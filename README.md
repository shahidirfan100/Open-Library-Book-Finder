## What does Open Library Book Finder do?

It searches the Open Library catalogue and returns one record per book, with the title, authors, first publish year, publishers, ISBNs, subjects, ISBN, ratings and cover image URL. Use it to build a book catalogue, enrich an existing storefront, or collect reading lists by topic or author. Input is a search term, an author, or a subject; output is a dataset you can export as JSON, CSV, or Excel.

## Why use Open Library Book Finder?

It turns a public book database into a clean dataset without you writing pagination, field trimming, or de-duplication code.

- Searches by general query, author, or subject through the documented `search.json` endpoint.
- Returns up to 1000 records per run, which the API serves in a single request.
- Keeps the Open Library work ID in `key` and the public page in `url`, so repeat runs can match rows.
- Filters by language and sorts by relevance, newest, oldest, random, or rating.
- Drops empty fields and de-duplicates repeated list values and repeated works.
- Falls back to the HTML search page when the JSON API fails, so one bad endpoint does not end the run.

## How do you run Open Library Book Finder?

1. Open the Actor in Apify Console.
2. Enter a search term in `query`, or fill `author` or `subject` instead.
3. Optionally set `results_wanted`, `sort`, `language`, and a proxy.
4. Click Start.
5. Open the dataset, or use the Overview and Detailed views.

The smallest working input:

```json
{
    "query": "clean code"
}
```

A run with no input at all searches `javascript`, which is the schema default for `query`.

## What data does it return?

One dataset item is one Open Library work. Fields with no value are omitted rather than written as `null`, so record shape varies by book.

| Field | Type | Description |
|-------|------|-------------|
| `key` | String | Open Library work ID, for example `/works/OL17618370W` |
| `title` | String | Main title |
| `subtitle` | String | Subtitle when the record has one |
| `author_name` | Array | Author names |
| `author_key` | Array | Author IDs |
| `first_publish_year` | Number | First publication year |
| `number_of_pages_median` | Number | Median page count across editions |
| `publisher` | Array | Up to 5 publishers |
| `isbn` | Array | Up to 5 ISBN values |
| `language` | Array | Language codes present on the work |
| `subject` | Array | Up to 10 subject tags |
| `person` | Array | Up to 5 related people |
| `place` | Array | Up to 5 related places |
| `time` | Array | Up to 5 related periods |
| `edition_count` | Number | Number of editions |
| `edition_key` | Array | Up to 5 edition IDs |
| `publish_date` | Array | Up to 5 publication dates |
| `publish_year` | Array | Up to 5 publication years |
| `lccn` | Array | Up to 3 LCCN values |
| `oclc` | Array | Up to 3 OCLC values |
| `contributor` | Array | Up to 5 contributors |
| `cover_i` | Number | Cover image ID |
| `cover_edition_key` | String | Edition ID that supplied the cover |
| `has_fulltext` | Boolean | Whether full text is available |
| `ratings_average` | Number | Average reader rating |
| `ratings_count` | Number | Number of ratings |
| `want_to_read_count` | Number | Readers who want to read it |
| `currently_reading_count` | Number | Readers currently reading it |
| `already_read_count` | Number | Readers who finished it |
| `url` | String | Link to the Open Library work page |
| `cover_url` | String | Link to the large cover image |
| `source` | String | `html_fallback` on records from the HTML fallback only |

## What inputs does it accept?

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `query` | String | `javascript` | General search term, or an ISBN |
| `author` | String | none | Author name |
| `subject` | String | none | Subject or category |
| `results_wanted` | Integer | `20` | Maximum records, 1 to 1000 |
| `sort` | String | `relevance` | `relevance`, `new`, `old`, `random`, or `rating` |
| `language` | String | none | Language code such as `eng` or `spa` |
| `proxyConfiguration` | Object | none | Apify Proxy or your own proxy URLs |

Search fields combine as follows. A supplied `query`, `author`, and `subject` are joined into one Open Library query. If you leave `query` at its default value and set `author` or `subject`, the default term is ignored so the author or subject search is not mixed with it.

Not supported: date ranges, edition-level search, deep paging beyond the first 1000 results, and cover downloads. The Actor returns cover URLs, not image files.

## Example runs

Author search, newest first:

```json
{
    "author": "Ursula K. Le Guin",
    "sort": "new",
    "results_wanted": 50
}
```

Spanish-language science fiction:

```json
{
    "subject": "science fiction",
    "language": "spa",
    "results_wanted": 100
}
```

ISBN lookup:

```json
{
    "query": "9780132350884",
    "results_wanted": 1
}
```

## Sample output

A real record from a `clean code` run, unedited:

```json
{
    "key": "/works/OL17618370W",
    "title": "Clean Code",
    "subtitle": "A Handbook of Agile Software Craftsmanship",
    "author_name": ["Robert C. Martin"],
    "author_key": ["OL2653686A"],
    "first_publish_year": 2008,
    "language": ["fre", "hun", "eng", "spa"],
    "cover_i": 8065615,
    "edition_count": 13,
    "has_fulltext": true,
    "url": "https://openlibrary.org/works/OL17618370W",
    "cover_url": "https://covers.openlibrary.org/b/id/8065615-L.jpg"
}
```

## What affects the results?

Empty fields are omitted, so two records from the same run can have different keys. List fields are capped to keep rows readable: 5 publishers, 5 ISBNs, 10 subjects, and 5 for the person, place, time, edition, date, and contributor lists. Records are de-duplicated by work ID, then by URL, then by title, author, and year.

`results_wanted` is capped at 1000 to keep each run to one request and a light response. An unrecognised `sort` value falls back to `relevance` with a warning instead of sending an invalid key to the API.

When the JSON API fails, the Actor reads the HTML search page instead. Fallback records contain only `title`, `author_name`, `first_publish_year`, `url`, `cover_url`, and `source`, with no ratings, ISBNs, publishers, or subjects. If the API and the fallback both fail, the run fails with the reason in the log instead of returning an empty dataset.

## How do you export or connect the data?

Apify Console exports the dataset as JSON, CSV, Excel, or XML. The dataset API returns the same items, and the Overview and Detailed views are available as filtered dataset views. You can also connect the dataset to Google Sheets, Airtable, Slack, webhooks, Make, or Zapier through Apify integrations.

## Frequently asked questions

### How many books can one run return?

Up to 1000. The Actor caps `results_wanted` at 1000 so each run needs only one API request.

### Do I need an API key or a proxy?

No. Open Library is open and requires no key. A proxy is optional and only useful for very large or repeated runs.

### Can I search by ISBN?

Yes, put the ISBN in `query`. Open Library matches it like any other search term.

### Why is a field missing from one record but present in another?

Open Library does not have that value for the work, and the Actor omits empty fields rather than writing `null`.

### Does the Actor stop if Open Library's JSON API fails?

It retries 429 and 5xx responses up to three times, then reads the HTML search page. If that also fails, the run fails with the cause in the log.

## Support

Report problems through the Apify Console issue link for this Actor. Include the run ID and the input you used.

## Legal notice

Open Library data is provided by the Internet Archive. Check the Open Library terms of use and your local law before redistributing the data. This Actor sends only the requests needed for the search you configure.
