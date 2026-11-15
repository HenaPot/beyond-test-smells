const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');

describe('crawler_url_parser.parse', function() {
  it('should return null for undefined input', function() {
    assert.strictEqual(crawler_url_parser.parse(), null);
  });

  it('should return null for URLs with illegal characters', function() {
    assert.strictEqual(crawler_url_parser.parse('http://example.com/<script>'), null);
    assert.strictEqual(crawler_url_parser.parse('normal.com', 'http://base.com/<script>'), null);
  });

  it('should return null for non-http protocols', function() {
    assert.strictEqual(crawler_url_parser.parse('ftp://example.com'), null);
    assert.strictEqual(crawler_url_parser.parse('javascript:alert(1)'), null);
  });

  it('should handle protocol-relative URLs', function() {
    const result = crawler_url_parser.parse('//example.com/path');
    assert.strictEqual(result.protocol, 'http:');
    assert.strictEqual(result.host, 'example.com');
  });

  it('should remove hash fragments', function() {
    const result = crawler_url_parser.parse('http://example.com/path#section');
    assert.strictEqual(result.url, 'http://example.com/path');
    assert.strictEqual(result.path, '/path');
  });

  it('should parse absolute URLs correctly', function() {
    const result = crawler_url_parser.parse('https://sub.example.com/path?q=1');
    assert.strictEqual(result.protocol, 'https:');
    assert.strictEqual(result.host, 'sub.example.com');
    assert.strictEqual(result.domain, 'example.com');
    assert.strictEqual(result.subdomain, 'sub');
    assert.strictEqual(result.path, '/path');
    assert.strictEqual(result.search, '?q=1');
    assert.strictEqual(result.querycount, 1);
  });

  it('should resolve relative URLs against base URL', function() {
    const result = crawler_url_parser.parse('/path', 'https://example.com/base/');
    assert.strictEqual(result.url, 'https://example.com/path');
    assert.strictEqual(result.baseurl, 'https://example.com/base/');
  });

  it('should handle relative URLs without base URL', function() {
    const result = crawler_url_parser.parse('path');
    assert.strictEqual(result.protocol, 'http:');
    assert.strictEqual(result.host, 'path');
  });

  it('should parse query parameters correctly', function() {
    const result = crawler_url_parser.parse('http://example.com?q1=1&q2=2');
    assert.strictEqual(result.querycount, 2);
    assert.strictEqual(result.search, '?q1=1&q2=2');
  });

  it('should handle complex relative paths with base URL', function() {
    const result = crawler_url_parser.parse('../../path', 'https://example.com/a/b/c/');
    assert.strictEqual(result.url, 'https://example.com/a/path');
  });

  it('should handle URLs without path', function() {
    const result = crawler_url_parser.parse('http://example.com');
    assert.strictEqual(result.path, '/');
  });

  it('should handle empty query strings', function() {
    const result = crawler_url_parser.parse('http://example.com?');
    assert.strictEqual(result.querycount, 0);
    assert.strictEqual(result.search, '?');
  });

  it('should handle international domains', function() {
    const result = crawler_url_parser.parse('http://xn--exmple-cua.com');
    assert.strictEqual(result.host, 'xn--exmple-cua.com');
  });
});
