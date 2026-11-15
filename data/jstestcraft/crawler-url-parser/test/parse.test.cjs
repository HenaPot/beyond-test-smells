const assert = require('assert');
const { parse } = require('/UT/dataset/crawler-url-parser/crawler-url-parser.js');
const URL = require('url');
const psl = require('psl');

describe('parse', function() {

    it('should return null if currentUrlStr is undefined', function() {
        assert.strictEqual(parse(undefined, 'http://example.com'), null);
    });

    it('should return null if currentUrlStr contains illegal characters', function() {
        assert.strictEqual(parse('http://exa\nmple.com', null), null);
        assert.strictEqual(parse('http://example.com', 'http://exa\nmple.com'), null);
    });

    it('should handle protocol-relative URLs correctly', function() {
        const result = parse('//example.com', null);
        assert.strictEqual(result.protocol, 'http:');
        assert.strictEqual(result.host, 'example.com');
    });

    it('should strip fragments from URLs', function() {
        const result = parse('http://example.com/page#fragment', null);
        assert.strictEqual(result.url, 'http://example.com/page');
    });

    it('should handle relative URLs with a base URL', function() {
        const result = parse('/page', 'http://example.com');
        assert.strictEqual(result.url, 'http://example.com/page');
    });

    it('should handle base URL with an illegal character', function() {
        assert.strictEqual(parse('/page', 'http://exa\nmple.com'), null);
    });

    it('should correctly parse a full URL', function() {
        const result = parse('http://sub.example.com/path?query=value', null);
        assert.strictEqual(result.url, 'http://sub.example.com/path?query=value');
        assert.strictEqual(result.protocol, 'http:');
        assert.strictEqual(result.host, 'sub.example.com');
        assert.strictEqual(result.path, '/path');
        assert.strictEqual(result.domain, 'example.com');
        assert.strictEqual(result.subdomain, 'sub');
        assert.strictEqual(result.search, '?query=value');
        assert.strictEqual(result.querycount, 1);
    });

    it('should handle URLs with different protocols', function() {
        assert.strictEqual(parse('ftp://example.com', null), null);
    });

    it('should handle empty strings as input', function() {
        const result = parse('', '');
        assert.strictEqual(result.url, 'http://');
    });

    it('should handle URLs with query parameters', function() {
        const result = parse('http://example.com/?key1=val1&key2=val2', null);
        assert.strictEqual(result.querycount, 2);
    });

    it('should handle URLs with no host but with a base URL', function() {
        const result = parse('../page', 'http://example.com/dir/');
        assert.strictEqual(result.url, 'http://example.com/page');
    });

    it('should handle base URL relative path resolution', function() {
        const result = parse('page', 'http://example.com/dir/');
        assert.strictEqual(result.url, 'http://example.com/dir/page');
    });

    it('should return null for unsupported protocols', function() {
        assert.strictEqual(parse('mailto:someone@example.com', null), null);
    });

    it('should correctly parse URLs with no path', function() {
        const result = parse('http://example.com', null);
        assert.strictEqual(result.path, '/');
    });

    it('should handle localhost URLs', function() {
        const result = parse('http://localhost:3000/page', null);
        assert.strictEqual(result.host, 'localhost:3000');
    });

    it('should handle querycount with no search', function() {
        const result = parse('http://example.com', null);
        assert.strictEqual(result.querycount, 0);
    });

    // Additional edge cases and security tests can be added here

});