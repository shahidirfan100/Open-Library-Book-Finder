## Selected API

- Endpoint: `https://openlibrary.org/search.json`
- Method: `GET`
- Auth: `None`
- Pagination: `limit` + `offset`
- Fields available: `numFound`, `start`, `numFoundExact`, `q`, `docs[]` with fields such as `key`, `title`, `subtitle`, `author_name`, `author_key`, `first_publish_year`, `cover_i`, `cover_edition_key`, `edition_count`, `language`, `has_fulltext`, plus optional metadata arrays and counts depending on result completeness.
- Fields currently missing in actor before cleanup: many optional fields were emitted as null/empty placeholders instead of being omitted, creating noisy output.
- Field count: output now keeps only non-empty fields per record and deduplicates list values/records.
