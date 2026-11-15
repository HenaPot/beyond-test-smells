const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');

describe('crawler_url_parser.parse', function() {
  it('should return null for undefined input', function() {
    assert.strictEqual(crawler_url_parser.parse(), null);
  });

  it('should return null for URLs with illegal characters', function() {
    assert.strictEqual(crawler_url_parser.parse('http://example.com/<script>'), null);
    assert.strictEqual(crawler_url_parser.parse('http://example.com', 'http://base.com/<script>'), null);
  });

  it('should handle protocol-less URLs', function() {
    const result = crawler_url_parser.parse('//example.com/path');
    assert.strictEqual(result.protocol, 'http:');
    assert.strictEqual(result.host, 'example.com');
  });

  it('should properly parse absolute URLs', function() {
    const result = crawler_url_parser.parse('https://sub.example.com/path?q=1');
    assert.strictEqual(result.url, 'https://sub.example.com/path?q=1');
    assert.strictEqual(result.protocol, 'https:');
    assert.strictEqual(result.host, 'sub.example.com');
    assert.strictEqual(result.domain, 'example.com');
    assert.strictEqual(result.subdomain, 'sub');
    assert.strictEqual(result.path, '/path');
    assert.strictEqual(result.search, '?q=1');
    assert.strictEqual(result.querycount, 1);
  });

  it('should properly parse relative URLs with base URL', function() {
    const result = crawler_url_parser.parse('/path', 'https://example.com/base');
    assert.strictEqual(result.url, 'https://example.com/path');
    assert.strictEqual(result.baseurl, 'https://example.com/base');
  });

  it('should handle relative URLs without protocol', function() {
    const result = crawler_url_parser.parse('example.com/path');
    assert.strictEqual(result.protocol, 'http:');
    assert.strictEqual(result.host, 'example.com');
  });

  it('should strip fragments from URLs', function() {
    const result = crawler_url_parser.parse('https://example.com/path#fragment');
    assert.strictEqual(result.url, 'https://example.com/path');
    assert.strictEqual(result.search, null);
  });

  it('should return null for non-http(s) protocols', function() {
    assert.strictEqual(crawler_url_parser.parse('ftp://example.com'), null);
    assert.strictEqual(crawler_url_parser.parse('mailto:test@example.com'), null);
  });

  it('should correctly count query parameters', function() {
    const singleParam = crawler_url_parser.parse('https://example.com?q=1');
    assert.strictEqual(singleParam.querycount, 1);

    const multiParam = crawler_url_parser.parse('https://example.com?q=1&sort=desc');
    assert.strictEqual(multiParam.querycount, 2);

    const noParam = crawler_url_parser.parse('https://example.com');
    assert.strictEqual(noParam.querycount, 0);
  });

  it('should handle complex relative paths with base URL', function() {
    const result = crawler_url_parser.parse('../path', 'https://example.com/base/sub');
    assert.strictEqual(result.url, 'https://example.com/base/path');
  });

  it('should handle domain and subdomain parsing', function() {
    const result1 = crawler_url_parser.parse('https://www.example.com');
    assert.strictEqual(result1.domain, 'example.com');
    assert.strictEqual(result1.subdomain, 'www');

    const result2 = crawler_url_parser.parse('https://example.com');
    assert.strictEqual(result2.domain, 'example.com');
    assert.strictEqual(result2.subdomain, null);
  });
});
