// Open Library Book Finder - JSON API scraper with HTML fallback
import { Actor, log } from 'apify';
import { CheerioCrawler, Dataset } from 'crawlee';
import { gotScraping } from 'got-scraping';

// Single-entrypoint main
await Actor.init();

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
        const cleaned = value
            .map((item) => cleanValue(item))
            .filter((item) => item !== undefined);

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

async function main() {
    try {
        const input = (await Actor.getInput()) || {};
        const {
            query = '',
            title = '',
            author = '',
            subject = '',
            isbn = '',
            resultsLimit = 100,
            offset = 0,
            fields = '*',
            sort = 'relevance',
            language = '',
            proxyConfiguration,
        } = input;

        const RESULTS_LIMIT = Number.isFinite(+resultsLimit) ? Math.max(1, Math.min(+resultsLimit, 1000)) : 100;

        const proxyConf = proxyConfiguration ? await Actor.createProxyConfiguration({ ...proxyConfiguration }) : undefined;

        // Build search query
        const buildSearchQuery = () => {
            const parts = [];
            if (query) parts.push(query.trim());
            if (title) parts.push(`title:${title.trim()}`);
            if (author) parts.push(`author:${author.trim()}`);
            if (subject) parts.push(`subject:${subject.trim()}`);
            if (isbn) parts.push(`isbn:${isbn.trim()}`);
            return parts.length > 0 ? parts.join(' ') : 'javascript';
        };

        const searchQuery = buildSearchQuery();
        log.info(`Starting Open Library search for: "${searchQuery}"`);

        // Priority 1: JSON API approach
        try {
            log.info('Using JSON API endpoint...');
            const apiUrl = new URL('https://openlibrary.org/search.json');
            apiUrl.searchParams.set('q', searchQuery);
            apiUrl.searchParams.set('limit', String(RESULTS_LIMIT));
            if (offset > 0) apiUrl.searchParams.set('offset', String(offset));
            if (fields !== '*') apiUrl.searchParams.set('fields', fields);
            if (sort && sort !== 'relevance') apiUrl.searchParams.set('sort', sort);
            if (language) apiUrl.searchParams.set('language', language);

            log.info(`API URL: ${apiUrl.href}`);

            const response = await gotScraping({
                url: apiUrl.href,
                responseType: 'json',
                proxyUrl: proxyConf ? await proxyConf.newUrl() : undefined,
                retry: {
                    limit: 3,
                    methods: ['GET'],
                },
                timeout: {
                    request: 30000,
                },
            });

            const data = response.body;

            if (!data || typeof data !== 'object') {
                throw new Error('Invalid JSON response from Open Library API');
            }

            const { numFound = 0, docs = [] } = data;
            log.info(`Found ${numFound} books, processing ${docs.length} results`);

            if (docs.length === 0) {
                log.warning('No books found for the given search criteria');
                await Actor.exit();
                return;
            }

            const seenRecords = new Set();
            const books = docs
                .map((doc) => {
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
                })
                .filter((record) => record && (record.key || record.title))
                .filter((record) => {
                    const dedupeKey = pickUniqueRecordKey(record);
                    if (seenRecords.has(dedupeKey)) return false;
                    seenRecords.add(dedupeKey);
                    return true;
                });

            if (books.length === 0) {
                log.warning('No valid non-empty books remained after cleanup and deduplication');
                await Actor.exit();
                return;
            }

            await Dataset.pushData(books);
            log.info(`Successfully saved ${books.length} cleaned books to dataset`);

        } catch (apiError) {
            log.error(`JSON API failed: ${apiError.message}`);

            // Priority 2: HTML fallback
            log.info('Falling back to HTML parsing...');
                
                const htmlUrl = `https://openlibrary.org/search?q=${encodeURIComponent(searchQuery)}&limit=${RESULTS_LIMIT}`;
                
                const crawler = new CheerioCrawler({
                    proxyConfiguration: proxyConf,
                    maxRequestRetries: 3,
                    useSessionPool: true,
                    maxConcurrency: 5,
                    requestHandlerTimeoutSecs: 60,
                    async requestHandler({ request, $, log: crawlerLog }) {
                        crawlerLog.info(`Processing HTML page: ${request.url}`);
                        
                        const books = [];
                        const seenRecords = new Set();
                        $('.searchResultItem, .bookalike, .book-item, .resultItem').each((_, element) => {
                            const $elem = $(element);
                            
                            const titleElem = $elem.find('.booktitle a, .resultTitle a, h3 a').first();
                            const title = titleElem.text().trim() || null;
                            const bookUrl = titleElem.attr('href') || null;
                            
                            const authorElem = $elem.find('.bookauthor a, .author a, .authorName').first();
                            const author = authorElem.text().trim() || null;
                            
                            const yearElem = $elem.find('.publishedYear, .first-publish-year, span[itemprop="datePublished"]').first();
                            const year = yearElem.text().trim() || null;
                            
                            const coverElem = $elem.find('img.cover, img.bookcover').first();
                            const coverUrl = coverElem.attr('src') || null;
                            
                            if (title) {
                                const cleaned = cleanValue({
                                    title,
                                    author_name: author ? [author] : [],
                                    first_publish_year: year ? parseInt(year, 10) : null,
                                    url: bookUrl ? `https://openlibrary.org${bookUrl}` : null,
                                    cover_url: coverUrl,
                                    source: 'html_fallback',
                                });
                                if (!cleaned) return;

                                const dedupeKey = pickUniqueRecordKey(cleaned);
                                if (seenRecords.has(dedupeKey)) return;
                                seenRecords.add(dedupeKey);

                                books.push(cleaned);
                            }
                        });

                        if (books.length > 0) {
                            await Dataset.pushData(books);
                            crawlerLog.info(`Scraped ${books.length} books from HTML`);
                        } else {
                            crawlerLog.warning('No books found in HTML parsing');
                        }
                    },
                });

                await crawler.run([htmlUrl]);
        }

        log.info('Scraping completed successfully');
    } finally {
        await Actor.exit();
    }
}

main().catch(err => { 
    log.error(`Fatal error: ${err.message}`); 
    console.error(err); 
    process.exit(1); 
});
