# Open Library Book Finder

<p align="center">
  <strong>Extract comprehensive book data from Open Library's vast collection using their official JSON API</strong>
</p>

<p align="center">
  <a href="https://openlibrary.org">Open Library</a> | 
  <a href="#features">Features</a> | 
  <a href="#usage">Usage</a> | 
  <a href="#input-configuration">Input</a> | 
  <a href="#output-data">Output</a>
</p>

---

## Overview

This scraper enables you to search and extract detailed book information from **Open Library**, one of the world's largest online libraries with millions of books. The tool leverages the official Open Library JSON API to retrieve accurate, structured data about books, authors, publishers, editions, and reader statistics.

Whether you're building a book recommendation system, conducting literary research, creating a reading list application, or analyzing publishing trends, this solution provides fast and reliable access to comprehensive bibliographic data.

### What is Open Library?

Open Library is an open, editable library catalog managed by the Internet Archive, building towards a web page for every book ever published. The platform contains metadata for over 20 million books, making it one of the most comprehensive book databases available.

---

## Features

<ul>
  <li><strong>JSON API Priority:</strong> Uses official Open Library JSON API for fast, structured data retrieval</li>
  <li><strong>Advanced Search Options:</strong> Search by title, author, subject, ISBN, or general keywords</li>
  <li><strong>Comprehensive Book Data:</strong> Extract titles, authors, publication years, ISBNs, subjects, ratings, and more</li>
  <li><strong>Cover Images:</strong> Direct URLs to book cover images in high quality</li>
  <li><strong>Multiple Editions:</strong> Track different editions and publication variations of the same work</li>
  <li><strong>Reader Statistics:</strong> Access ratings, reading counts, and popularity metrics</li>
  <li><strong>Flexible Filtering:</strong> Filter by language, publication date, and other criteria</li>
  <li><strong>Pagination Support:</strong> Handle large result sets with offset and limit controls</li>
  <li><strong>HTML Fallback:</strong> Optional HTML parsing if API access is unavailable</li>
  <li><strong>Clean Data Structure:</strong> Well-organized output ready for immediate use</li>
</ul>

---

## Usage

### Quick Start

<ol>
  <li>Enter your search query (e.g., "python programming", "Jane Austen", "science fiction")</li>
  <li>Configure optional filters like language, author, or subject</li>
  <li>Set the maximum number of results you want to retrieve</li>
  <li>Run the scraper and download your data</li>
</ol>

### Use Cases

<details>
<summary><strong>Building a Book Database</strong></summary>
<p>Extract comprehensive metadata to build a custom book catalog or library management system with detailed information about titles, authors, publishers, and editions.</p>
</details>

<details>
<summary><strong>Research and Analysis</strong></summary>
<p>Gather data for literary research, publishing trends analysis, or academic studies. Track publication patterns, subject distributions, and reader engagement metrics.</p>
</details>

<details>
<summary><strong>E-commerce Integration</strong></summary>
<p>Populate online bookstores with accurate product information including ISBNs, cover images, descriptions, and author details.</p>
</details>

<details>
<summary><strong>Reading List Applications</strong></summary>
<p>Create book recommendation engines, reading challenge trackers, or personal library organizers with rich book metadata.</p>
</details>

<details>
<summary><strong>Content Aggregation</strong></summary>
<p>Aggregate book information for blogs, newsletters, or educational platforms focused on literature and reading.</p>
</details>

---

## Input Configuration

### Basic Parameters

<table>
  <thead>
    <tr>
      <th>Parameter</th>
      <th>Type</th>
      <th>Description</th>
      <th>Example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>query</code></td>
      <td>string</td>
      <td>General search term to find books</td>
      <td>"artificial intelligence"</td>
    </tr>
    <tr>
      <td><code>title</code></td>
      <td>string</td>
      <td>Search by specific book title</td>
      <td>"The Great Gatsby"</td>
    </tr>
    <tr>
      <td><code>author</code></td>
      <td>string</td>
      <td>Filter by author name</td>
      <td>"Stephen King"</td>
    </tr>
    <tr>
      <td><code>subject</code></td>
      <td>string</td>
      <td>Filter by subject or category</td>
      <td>"science fiction"</td>
    </tr>
    <tr>
      <td><code>isbn</code></td>
      <td>string</td>
      <td>Search by ISBN-10 or ISBN-13</td>
      <td>"9780140328721"</td>
    </tr>
    <tr>
      <td><code>resultsLimit</code></td>
      <td>integer</td>
      <td>Maximum number of books (1-1000)</td>
      <td>100</td>
    </tr>
  </tbody>
</table>

### Advanced Options

<table>
  <thead>
    <tr>
      <th>Parameter</th>
      <th>Type</th>
      <th>Description</th>
      <th>Default</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>offset</code></td>
      <td>integer</td>
      <td>Number of results to skip (pagination)</td>
      <td>0</td>
    </tr>
    <tr>
      <td><code>fields</code></td>
      <td>string</td>
      <td>Comma-separated fields to return (* for all)</td>
      <td>"*"</td>
    </tr>
    <tr>
      <td><code>sort</code></td>
      <td>string</td>
      <td>Sort order: relevance, new, old, random, rating</td>
      <td>"relevance"</td>
    </tr>
    <tr>
      <td><code>language</code></td>
      <td>string</td>
      <td>Filter by language code (eng, spa, fra, etc.)</td>
      <td>""</td>
    </tr>
    <tr>
      <td><code>enableHtmlFallback</code></td>
      <td>boolean</td>
      <td>Enable HTML parsing if API fails</td>
      <td>false</td>
    </tr>
    <tr>
      <td><code>proxyConfiguration</code></td>
      <td>object</td>
      <td>Proxy settings for requests</td>
      <td>none</td>
    </tr>
  </tbody>
</table>

### Example Input

```json
{
  "query": "machine learning",
  "author": "Andrew Ng",
  "resultsLimit": 50,
  "sort": "rating",
  "language": "eng"
}
```

---

## Output Data

### Data Structure

Each book in the dataset includes:

<table>
  <thead>
    <tr>
      <th>Field</th>
      <th>Type</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>key</code></td>
      <td>string</td>
      <td>Open Library unique identifier for the book</td>
    </tr>
    <tr>
      <td><code>title</code></td>
      <td>string</td>
      <td>Book title</td>
    </tr>
    <tr>
      <td><code>subtitle</code></td>
      <td>string</td>
      <td>Book subtitle (if available)</td>
    </tr>
    <tr>
      <td><code>author_name</code></td>
      <td>array</td>
      <td>List of author names</td>
    </tr>
    <tr>
      <td><code>author_key</code></td>
      <td>array</td>
      <td>Open Library author identifiers</td>
    </tr>
    <tr>
      <td><code>first_publish_year</code></td>
      <td>integer</td>
      <td>Year of first publication</td>
    </tr>
    <tr>
      <td><code>number_of_pages_median</code></td>
      <td>integer</td>
      <td>Median page count across editions</td>
    </tr>
    <tr>
      <td><code>publisher</code></td>
      <td>array</td>
      <td>List of publishers (top 5)</td>
    </tr>
    <tr>
      <td><code>isbn</code></td>
      <td>array</td>
      <td>ISBN numbers (top 5)</td>
    </tr>
    <tr>
      <td><code>language</code></td>
      <td>array</td>
      <td>Language codes</td>
    </tr>
    <tr>
      <td><code>subject</code></td>
      <td>array</td>
      <td>Book subjects/categories (top 10)</td>
    </tr>
    <tr>
      <td><code>edition_count</code></td>
      <td>integer</td>
      <td>Total number of editions</td>
    </tr>
    <tr>
      <td><code>cover_i</code></td>
      <td>integer</td>
      <td>Cover image ID</td>
    </tr>
    <tr>
      <td><code>cover_url</code></td>
      <td>string</td>
      <td>Direct URL to large cover image</td>
    </tr>
    <tr>
      <td><code>ratings_average</code></td>
      <td>float</td>
      <td>Average rating score</td>
    </tr>
    <tr>
      <td><code>ratings_count</code></td>
      <td>integer</td>
      <td>Total number of ratings</td>
    </tr>
    <tr>
      <td><code>want_to_read_count</code></td>
      <td>integer</td>
      <td>Number of users who want to read this book</td>
    </tr>
    <tr>
      <td><code>currently_reading_count</code></td>
      <td>integer</td>
      <td>Number of users currently reading</td>
    </tr>
    <tr>
      <td><code>already_read_count</code></td>
      <td>integer</td>
      <td>Number of users who finished reading</td>
    </tr>
    <tr>
      <td><code>url</code></td>
      <td>string</td>
      <td>Open Library book page URL</td>
    </tr>
  </tbody>
</table>

### Example Output

```json
{
  "key": "/works/OL45804W",
  "title": "Fantastic Mr. Fox",
  "subtitle": null,
  "author_name": ["Roald Dahl"],
  "author_key": ["/authors/OL34184A"],
  "first_publish_year": 1970,
  "number_of_pages_median": 96,
  "publisher": ["Puffin", "Knopf", "Penguin Books"],
  "isbn": ["9780142410349", "9780141346465"],
  "language": ["eng"],
  "subject": ["Foxes", "Children's fiction", "Animals"],
  "edition_count": 123,
  "cover_i": 8739161,
  "cover_url": "https://covers.openlibrary.org/b/id/8739161-L.jpg",
  "ratings_average": 4.15,
  "ratings_count": 12456,
  "want_to_read_count": 3421,
  "currently_reading_count": 876,
  "already_read_count": 8932,
  "url": "https://openlibrary.org/works/OL45804W",
  "has_fulltext": true
}
```

### Multiple Views

Results are available in multiple pre-configured views:

<ul>
  <li><strong>Overview:</strong> Essential fields with cover images for quick browsing</li>
  <li><strong>Detailed:</strong> Comprehensive information including subjects, publishers, and statistics</li>
  <li><strong>All Data:</strong> Complete raw dataset with all available fields</li>
</ul>

---

## Performance and Limits

<table>
  <tbody>
    <tr>
      <td><strong>Speed</strong></td>
      <td>Fast JSON API responses, typically under 2 seconds per request</td>
    </tr>
    <tr>
      <td><strong>Maximum Results</strong></td>
      <td>Up to 1000 books per run (API limitation)</td>
    </tr>
    <tr>
      <td><strong>Pagination</strong></td>
      <td>Use offset parameter for retrieving additional results beyond initial limit</td>
    </tr>
    <tr>
      <td><strong>Rate Limiting</strong></td>
      <td>Respects Open Library API rate limits automatically</td>
    </tr>
  </tbody>
</table>

---

## Data Export Options

Results can be exported in multiple formats:

<ul>
  <li><strong>JSON:</strong> Structured data format for programmatic access</li>
  <li><strong>CSV:</strong> Spreadsheet-compatible format for analysis</li>
  <li><strong>Excel:</strong> Direct import to Microsoft Excel or Google Sheets</li>
  <li><strong>HTML:</strong> Formatted table view for reports</li>
  <li><strong>RSS:</strong> For content syndication</li>
</ul>

---

## Error Handling

The scraper includes robust error handling:

<ul>
  <li>Automatic retry on temporary failures</li>
  <li>Graceful handling of invalid ISBNs or search terms</li>
  <li>Clear error messages for troubleshooting</li>
  <li>Optional HTML fallback if API is unavailable</li>
  <li>Input validation to prevent invalid configurations</li>
</ul>

---

## Best Practices

### Search Optimization

<ul>
  <li>Use specific search terms for better accuracy</li>
  <li>Combine multiple filters (author + subject) to narrow results</li>
  <li>Start with smaller result limits while testing queries</li>
  <li>Use ISBN search for exact book matching</li>
</ul>

### Performance Tips

<ul>
  <li>Request only needed fields using the <code>fields</code> parameter to reduce response size</li>
  <li>Use pagination (offset) for large datasets rather than requesting all results at once</li>
  <li>Enable proxy configuration for high-volume scraping</li>
  <li>Avoid enabling HTML fallback unless necessary</li>
</ul>

### Data Quality

<ul>
  <li>Verify ISBN format before searching (10 or 13 digits)</li>
  <li>Author names may have slight variations across editions</li>
  <li>Subject tags are user-contributed and may vary in specificity</li>
  <li>Rating counts indicate popularity but not all books have ratings</li>
</ul>

---

## Common Questions

<details>
<summary><strong>How many books can I extract?</strong></summary>
<p>You can extract up to 1000 books per run due to Open Library API limitations. For larger datasets, use the offset parameter to paginate through results across multiple runs.</p>
</details>

<details>
<summary><strong>Are cover images included?</strong></summary>
<p>Yes, the scraper provides direct URLs to high-quality cover images hosted on Open Library's CDN. Images are available in multiple sizes.</p>
</details>

<details>
<summary><strong>Can I search by ISBN?</strong></summary>
<p>Absolutely. Use the <code>isbn</code> parameter to search for specific books by their ISBN-10 or ISBN-13 numbers.</p>
</details>

<details>
<summary><strong>What languages are supported?</strong></summary>
<p>Open Library contains books in hundreds of languages. Use language codes like "eng" (English), "spa" (Spanish), "fra" (French), etc. to filter results.</p>
</details>

<details>
<summary><strong>Is this scraper free to use?</strong></summary>
<p>Yes, Open Library's API is free and open. This scraper respects their terms of service and rate limits. Apify platform charges apply based on your subscription plan.</p>
</details>

<details>
<summary><strong>How accurate is the data?</strong></summary>
<p>Open Library data is community-maintained and generally highly accurate. However, some fields may be incomplete for older or obscure books. The scraper returns data exactly as provided by Open Library's API.</p>
</details>

<details>
<summary><strong>Can I use this for commercial projects?</strong></summary>
<p>Yes, Open Library's data is available under the CC0 public domain dedication. Always verify current licensing terms on the Open Library website.</p>
</details>

---

## Technical Details

### API Endpoint

The scraper primarily uses:
```
https://openlibrary.org/search.json
```

### Request Method

HTTP GET requests with query parameters

### Response Format

JSON with nested objects and arrays

### Authentication

No authentication required for Open Library API

---

## Changelog

<dl>
  <dt><strong>Version 1.0.0</strong> (December 2025)</dt>
  <dd>
    <ul>
      <li>Initial release with JSON API support</li>
      <li>Advanced search by title, author, subject, ISBN</li>
      <li>Comprehensive book metadata extraction</li>
      <li>Multiple output views (overview, detailed)</li>
      <li>Cover image URL generation</li>
      <li>Reader statistics and ratings</li>
      <li>Optional HTML fallback support</li>
      <li>Pagination with offset/limit controls</li>
    </ul>
  </dd>
</dl>

---

## License

Apache-2.0

---

## Support

For questions, issues, or feature requests, please refer to the Apify platform documentation or contact support through the Apify Console.

---

<p align="center">
  <strong>Start discovering books today with Open Library Book Finder</strong>
</p>
