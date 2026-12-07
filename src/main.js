// Open Library Book Finder - JSON API scraper with HTML fallback
import { Actor, log } from 'apify';
import * as cheerio from 'cheerio';
import { Impit } from 'impit';

import { buildSearchQuery, clampResults, pickSort } from './query.js';

const REQUEST_TIMEOUT_MS = 30000;
const REQUEST_RETRIES = 3;

// Remove null/empty values recursively and keep only meaningful data.
const cleanValue = (value) => {
    if (value === null || value === undefined) return undefined;

    if (typeof value === 'string') {
        const trimmed = value.trim();
        return trimmed.length > 0 ? trimmed : undefined;
    }

    if (typeof value === 'number' && !Number.isFinite(value)) {
        return undefined;
    }

    if (Array.isArray(value)) {
        const cleaned = value.map((item) => cleanValue(item)).filter((item) => item !== undefined);

        if (cleaned.length === 0) return undefined;

        const seen = new Set();
        const deduped = cleaned.filter((item) => {
            const key = typeof item === 'object' ? JSON.stringify(item) : String(item);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });

        return deduped.length > 0 ? deduped : undefined;
    }

    if (typeof value === 'object') {
        const cleanedObject = Object.fromEntries(
            Object.entries(value)
                .map(([key, val]) => [key, cleanValue(val)])
                .filter(([, val]) => val !== undefined),
        );
        return Object.keys(cleanedObject).length > 0 ? cleanedObject : undefined;
    }

    return value;
};

const pickUniqueRecordKey = (record) => {
    if (record?.key) return record.key;
    if (record?.url) return record.url;
    const title = record?.title || '';
    const authors = Array.isArray(record?.author_name) ? record.author_name.join('|') : '';
    const year = record?.first_publish_year || '';
    return `${title}|${authors}|${year}`;
};

const mapDoc = (doc) => {
    const bookData = {
        key: doc.key || null,
        title: doc.title || null,
        subtitle: doc.subtitle || null,
        author_name: doc.author_name || [],
        author_key: doc.author_key || [],
        first_publish_year: doc.first_publish_year || null,
        number_of_pages_median: doc.number_of_pages_median || null,
        publisher: doc.publisher ? doc.publisher.slice(0, 5) : [],
        isbn: doc.isbn ? doc.isbn.slice(0, 5) : [],
        language: doc.language || [],
        subject: doc.subject ? doc.subject.slice(0, 10) : [],
        person: doc.person ? doc.person.slice(0, 5) : [],
        place: doc.place ? doc.place.slice(0, 5) : [],
        time: doc.time ? doc.time.slice(0, 5) : [],
        cover_i: doc.cover_i || null,
        cover_edition_key: doc.cover_edition_key || null,
        edition_count: doc.edition_count || null,
        edition_key: doc.edition_key ? doc.edition_key.slice(0, 5) : [],
        publish_date: doc.publish_date ? doc.publish_date.slice(0, 5) : [],
        publish_year: doc.publish_year ? doc.publish_year.slice(0, 5) : [],
        lccn: doc.lccn ? doc.lccn.slice(0, 3) : [],
        oclc: doc.oclc ? doc.oclc.slice(0, 3) : [],
        contributor: doc.contributor ? doc.contributor.slice(0, 5) : [],
        has_fulltext: doc.has_fulltext || false,
        ratings_average: doc.ratings_average || null,
        ratings_count: doc.ratings_count || null,
        want_to_read_count: doc.want_to_read_count || null,
        currently_reading_count: doc.currently_reading_count || null,
        already_read_count: doc.already_read_count || null,
        url: doc.key ? `https://openlibrary.org${doc.key}` : null,
        cover_url: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : null,
    };

    return cleanValue(bookData);
};

const dedupe = (records) => {
    const seen = new Set();
    return records.filter((record) => {
        const dedupeKey = pickUniqueRecordKey(record);
        if (seen.has(dedupeKey)) return false;
        seen.add(dedupeKey);
        return true;
    });
};

// Retries 429 and 5xx only; a 4xx contract error is retried by nobody.
const fetchWithRetry = async (client, url) => {
    for (let attempt = 1; ; attempt++) {
        let response;
        try {
            response = await client.fetch(url);
        } catch (err) {
            if (attempt >= REQUEST_RETRIES) throw new Error(`Open Library request failed: ${err.message}`);
            log.warning(`Open Library request failed (${err.message}), retry ${attempt}/${REQUEST_RETRIES}`);
            await new Promise((resolve) => {
                setTimeout(resolve, 500 * attempt);
            });
            continue;
        }

        if (response.ok) return response;

        const error = new Error(`HTTP ${response.status} from Open Library`);
        const retryable = response.status === 429 || response.status >= 500;
        if (!retryable || attempt >= REQUEST_RETRIES) throw error;

        log.warning(`HTTP ${response.status} from Open Library, retry ${attempt}/${REQUEST_RETRIES}`);
        await new Promise((resolve) => {
            setTimeout(resolve, 500 * attempt);
        });
    }
};

async function main() {
    let input = {};
    try {
        input = (await Actor.getInput()) || {};
    } catch (err) {
        // apify 4 throws when no INPUT record exists; a no-input run uses the documented default query.
        if (!/input does not exist/i.test(err.message)) throw err;
    }
    const {
        query: rawQuery = '',
        author: rawAuthor = '',
        subject: rawSubject = '',
        results_wanted: rawResults = 20,
        sort = 'relevance',
        language = '',
        proxyConfiguration,
    } = input;

    const query = String(rawQuery).trim();
    const author = String(rawAuthor).trim();
    const subject = String(rawSubject).trim();
    const resultsLimit = clampResults(rawResults);

    const sortBy = pickSort(sort);
    if (sortBy !== sort) log.warning(`Unknown sort "${sort}", using "relevance"`);

    const searchQuery = buildSearchQuery({ query, author, subject });

    if (!searchQuery) {
        throw new Error('No search criteria provided. Set query, author, or subject.');
    }

    log.info(`Searching Open Library: "${searchQuery}" | limit=${resultsLimit} | sort=${sortBy}`);

    const proxyConf = proxyConfiguration ? await Actor.createProxyConfiguration({ ...proxyConfiguration }) : undefined;
    const proxyUrl = proxyConf ? await proxyConf.newUrl() : undefined;

    // One client for the run: keeps the TLS/profile state and connection pool.
    const client = new Impit({
        browser: 'chrome',
        timeout: REQUEST_TIMEOUT_MS,
        ...(proxyUrl && { proxyUrl }),
    });

    let saved = 0;
    let apiError;

    try {
        const apiUrl = new URL('https://openlibrary.org/search.json');
        apiUrl.searchParams.set('q', searchQuery);
        apiUrl.searchParams.set('limit', String(resultsLimit));
        if (sortBy !== 'relevance') apiUrl.searchParams.set('sort', sortBy);
        if (language) apiUrl.searchParams.set('language', String(language).trim());
        log.info(`API: ${apiUrl.href}`);

        const data = await (await fetchWithRetry(client, apiUrl.href)).json();
        if (!data || typeof data !== 'object' || !Array.isArray(data.docs)) {
            throw new Error('Unexpected JSON shape from Open Library search API');
        }

        const { numFound = 0, docs } = data;
        log.info(`numFound=${numFound}, received=${docs.length}`);

        if (docs.length === 0) {
            log.warning('Open Library returned no results for this search');
        } else {
            const books = dedupe(docs.map(mapDoc).filter((record) => record && (record.key || record.title)));

            if (books.length === 0) {
                log.warning('No usable books remained after cleanup');
            } else {
                await Actor.pushData(books);
                saved = books.length;
                log.info(`Saved ${saved} books to dataset`);
            }
        }
    } catch (err) {
        apiError = err;
        log.warning(`JSON API failed: ${err.message}. Falling back to HTML search`);

        const htmlUrl = `https://openlibrary.org/search?q=${encodeURIComponent(searchQuery)}&limit=${resultsLimit}`;
        const $ = cheerio.load(await (await fetchWithRetry(client, htmlUrl)).text());

        const books = [];
        const seenRecords = new Set();
        $('.searchResultItem, .bookalike, .book-item, .resultItem').each((_, element) => {
            const $elem = $(element);

            const titleElem = $elem.find('.booktitle a, .resultTitle a, h3 a').first();
            const title = titleElem.text().trim() || null;
            const bookUrl = titleElem.attr('href') || null;

            const authorElem = $elem.find('.bookauthor a, .author a, .authorName').first();
            const bookAuthor = authorElem.text().trim() || null;

            // Current markup has no year attribute; it reads "First published in 1996".
            const yearMatch = $elem.find('.resultDetails').text().match(/First published in (\d{4})/i);
            const year = yearMatch ? Number(yearMatch[1]) : null;

            const coverElem = $elem.find('.bookcover img, img.cover, img.bookcover').first();
            const coverUrl = coverElem.attr('src') || null;

            if (!title) return;

            const cleaned = cleanValue({
                title,
                author_name: bookAuthor ? [bookAuthor] : [],
                first_publish_year: year,
                url: bookUrl ? new URL(bookUrl, 'https://openlibrary.org').href : null,
                cover_url: coverUrl ? new URL(coverUrl, 'https://openlibrary.org').href : null,
                source: 'html_fallback',
            });
            if (!cleaned) return;

            const dedupeKey = pickUniqueRecordKey(cleaned);
            if (seenRecords.has(dedupeKey)) return;
            seenRecords.add(dedupeKey);

            books.push(cleaned);
        });

        const limited = books.slice(0, resultsLimit);
        if (limited.length > 0) {
            await Actor.pushData(limited);
            saved = limited.length;
            log.info(`Saved ${saved} books from HTML fallback`);
        } else if (/Human Verification/i.test($('title').text())) {
            log.warning('Open Library served its verification page to the HTML fallback');
        } else {
            log.warning('No book rows matched the HTML fallback selectors');
        }
    }

    // An unreachable or malformed API followed by an empty fallback is a failure, not an empty result.
    if (apiError && saved === 0) {
        throw new Error(`Open Library search failed: ${apiError.message}`);
    }

    log.info(`Done | saved=${saved} | search="${searchQuery}"`);
}

await Actor.init();

main()
    .then(() => Actor.exit())
    .catch(async (err) => {
        log.error(`Fatal error: ${err.message}`);
        await Actor.exit({ exitCode: 1 });
    });
