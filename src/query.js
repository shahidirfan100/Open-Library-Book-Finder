// Pure input decisions for the Open Library actor.

// Mirrors the input_schema query default so a run with no search mode still has one.
export const DEFAULT_QUERY = 'javascript';
// Open Library serves this many docs in a single search.json response; higher limits are clamped.
export const MAX_RESULTS = 1000;
export const SORT_OPTIONS = new Set(['relevance', 'new', 'old', 'random', 'rating']);

export function buildSearchQuery({ query = '', author = '', subject = '', defaultQuery = DEFAULT_QUERY } = {}) {
    // query.default is resolved into the input even when the caller only set author or subject,
    // so an untouched default must not leak into their search.
    const hasFilter = Boolean(author || subject);
    const term = query || (hasFilter ? '' : defaultQuery);
    const parts = [];
    if (term && (!hasFilter || term !== defaultQuery)) parts.push(term);
    if (author) parts.push(`author:${author}`);
    if (subject) parts.push(`subject:${subject}`);
    return parts.join(' ');
}

export function clampResults(value) {
    return Math.min(MAX_RESULTS, Math.max(1, Math.floor(Number(value)) || 20));
}

export function pickSort(value) {
    return SORT_OPTIONS.has(value) ? value : 'relevance';
}
