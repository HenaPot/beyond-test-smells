const assert = require('assert');
const cheerio = require('cheerio');
const { extract } = require('/UT/dataset/crawler-url-parser/crawler-url-parser');

// Mocking parse and gettype utility functions
function parse(url, baseUrl) {
    if (!url) return null;
    try {
        let fullUrl = new URL(url, baseUrl);
        return { url: fullUrl.href };
    } catch (e) {
        return null;
    }
}

function gettype(currentUrl, baseUrl) {
    // Sample implementation for testing
    return currentUrl.url.startsWith(baseUrl.url) ? 'internal' : 'external';
}

describe('extract', function () {
    it('should return an empty array for empty data and sourceUrl', function () {
        const result = extract('', '');
        assert.deepStrictEqual(result, []);
    });

    it('should handle HTML with no anchors', function () {
        const html = '<html><head></head><body></body></html>';
        const result = extract(html, 'http://example.com');
        assert.deepStrictEqual(result, []);
    });

    it('should extract URLs from anchor tags', function () {
        const html = '<a href="http://external.com">External</a>';
        const result = extract(html, 'http://example.com');
        
        const expected = [{ url: 'http://external.com/', text: 'External', type: 'external' }];
        assert.deepStrictEqual(result, expected);
    });

    it('should handle base tag and override base URL', function () {
        const html = '<base href="http://another.com"><a href="/page">Page</a>';
        const result = extract(html, 'http://example.com');
        
        const expected = [{ url: 'http://another.com/page', text: 'Page', type: 'internal' }];
        assert.deepStrictEqual(result, expected);
    });

    it('should ignore invalid href values', function () {
        const html = '<a href="javascript:void(0)">Ignore</a>';
        const result = extract(html, 'http://example.com');
        assert.deepStrictEqual(result, []);
    });

    it('should handle invalid base URL gracefully', function () {
        const html = '<base href="invalid-url"><a href="/page">Page</a>';
        const result = extract(html, 'http://example.com');
        
        const expected = [{ url: 'http://example.com/page', text: 'Page', type: 'internal' }];
        assert.deepStrictEqual(result, expected);
    });

    it('should concatenate text for duplicate URLs', function () {
        const html = '<a href="http://common.com">First</a><a href="http://common.com">Second</a>';
        const result = extract(html, 'http://example.com');

        const expected = [{ url: 'http://common.com/', text: 'First Second', type: 'external' }];
        assert.deepStrictEqual(result, expected);
    });

    it('should handle complex nested HTML structures', function () {
        const html = '<div><a href="/nested">Nested</a></div>';
        const result = extract(html, 'http://example.com');

        const expected = [{ url: 'http://example.com/nested', text: 'Nested', type: 'internal' }];
        assert.deepStrictEqual(result, expected);
    });

    it('should throw TypeError for invalid data type', function () {
        assert.throws(() => extract(null, 'http://example.com'), TypeError);
        assert.throws(() => extract(undefined, 'http://example.com'), TypeError);
        assert.throws(() => extract(1234, 'http://example.com'), TypeError);
    });

    it('should handle large HTML documents without errors', function () {
        const html = '<a href="http://large.com">Large</a>'.repeat(1000);
        const result = extract(html, 'http://example.com');

        assert.strictEqual(result.length, 1000);
        assert.strictEqual(result[0].url, 'http://large.com/');
        assert.strictEqual(result[0].type, 'external');
    });
});