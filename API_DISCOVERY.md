## Selected API

- Endpoint: `https://openlibrary.org/search.json`
- Method: `GET`
- Auth: `None`
- Pagination: `limit` + `offset`
- Fields available: `numFound`, `start`, `numFoundExact`, `q`, `docs[]` with fields such as `key`, `title`, `subtitle`, `author_name`, `author_key`, `first_publish_year`, `cover_i`, `cover_edition_key`, `edition_count`, `language`, `has_fulltext`, plus optional metadata arrays and counts depending on result completeness.
- Field count: output keeps only non-empty fields per record and deduplicates list values/records.

## Verified contract (live, 2026-12-07)

| Request | Result |
|---|---|
| `q=javascript&limit=20` | 200, `numFound=2991`, 20 docs |
| `q=javascript&limit=1000` | 200, 1000 docs |
| `q=javascript&limit=5000` | 200, `numFound=2991`, 2991 docs, ~6.7 s |
| `q=javascript&limit=100&offset=100` | 200, next page, different docs |
| `q=javascript&sort=new` | 200, ordered by year |
| `q=javascript&sort=old` | 200, ordered ascending |
| `q=javascript&sort=random` | 200, randomized |
| `q=javascript&sort=rating` | 200, ordered by rating |
| `q=javascript&language=eng` | 200, `numFound` 2991 → 2036 |
| `q=author:Stephen+King` | 200, author filter works inside `q` |

`limit` is honoured past 100 in a single request, so the actor makes one request per run and caps `results_wanted` at 1000.

## Flow

1. Resolve input via `Actor.getInput()`, apply `query` → `author` → `subject` precedence, cap the limit.
2. One `impit` client (chrome profile, 30 s timeout) for both requests.
3. `GET /search.json` once, retry up to 3 times on 429/5xx with backoff.
4. Clean, deduplicate, push to the dataset with `Actor.pushData`.
5. On API failure only: `GET /search?q=…` with the same client and parse the rows with Cheerio.
6. Fail the run when the API failed and the fallback produced nothing.

Single points of failure:
- `search.json` availability; the HTML fallback is the only recovery path.
- `sort` must be one of the documented keys (see below); an unknown key returns 500 on every retry.

## HTTP client

`impit` 0.14.x, `browser: 'chrome'`, one instance per run, `timeout: 30000`, retries on 429 and 5xx only.
Crawlee's `CheerioCrawler` is not used: against Open Library it received the `Human Verification` page instead of results, so the fallback now reuses the impit client and parses with Cheerio directly.

## HTML fallback selectors

Verified against `https://openlibrary.org/search?q=javascript&limit=20` (20 rows extracted with title, author, year, cover and URL):

| Field | Selector / source |
|---|---|
| Row | `.searchResultItem, .bookalike, .book-item, .resultItem` |
| Title + URL | `.booktitle a, .resultTitle a, h3 a` |
| Author | `.bookauthor a, .author a, .authorName` |
| Year | `.resultDetails` text, `First published in (\\d{4})` |
| Cover | `.bookcover img, img.cover, img.bookcover` (protocol-relative `src`) |

## Failure log

| Date | Symptom | Cause | Resolution |
|---|---|---|---|
| 2026-12-07 | `sort=ratings_average` → HTTP 500 `Internal Server Error` | Not a valid Open Library sort key | Sort is validated against the allowed set; unknown values fall back to `relevance` with a warning |
| 2026-12-07 | `sort=zzz` → HTTP 500 | Same | Same |
| 2026-12-07 | Run reported success with an empty dataset after an API failure | `Actor.exit()` in `finally` masked the thrown error | Exit code is now set from the run result; API failure + empty fallback throws |
| 2026-12-07 | Author-only search returned results mixed with the default query | `query.default` is resolved into input alongside `author` | Untouched default query is ignored when `author`/`subject` is set |
| 2026-12-07 | HTML fallback rows had no year and no cover | Selectors `img.cover`, `img.bookcover` and the year attributes no longer exist | Switched to `.bookcover img` and parsed `First published in YYYY` from `.resultDetails`; 20/20 rows now complete |
| 2026-12-07 | HTML fallback returned zero rows and the run still succeeded | Crawlee 4 `CheerioCrawler` was served `Human Verification \| Open Library` | Fallback now uses the same impit chrome profile plus Cheerio; 5/5 rows on a forced API failure |
| 2026-12-07 | `Unrecognized key: "useSessionPool" in HttpCrawlerOptions` | Crawlee 4 removed the option | Removed with the Crawlee fallback |
| 2026-12-07 | A run with no INPUT record failed with `Input does not exist` | apify 4 `Actor.getInput()` throws instead of returning null | Only that error is tolerated and the documented default query is used |
