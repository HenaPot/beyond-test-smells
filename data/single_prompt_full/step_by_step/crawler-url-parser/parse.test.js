const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');

describe('crawler_url_parser.parse', function() {
  describe('Basic URL parsing', function() {
    it('should parse a simple http URL', function() {
      const result = crawler_url_parser.parse('http://example.com/path');
      assert.deepStrictEqual(result, {
        url: 'http://example.com/path',
        baseurl: null,
        protocol: 'http:',
        host: 'example.com',
        domain: 'example.com',
        subdomain: null,
        path: '/path',
        search: null,
        querycount: 0
      });
    });

    it('should parse a https URL with query params', function() {
      const result = crawler_url_parser.parse('https://sub.example.com/path?key=val');
      assert.deepStrictEqual(result, {
        url: 'https://sub.example.com/path?key=val',
        baseurl: null,
        protocol: 'https:',
        host: 'sub.example.com',
        domain: 'example.com',
        subdomain: 'sub',
        path: '/path',
        search: '?key=val',
        querycount: 1
      });
    });
  });

  describe('Relative URL resolution', function() {
    it('should resolve relative path with base URL', function() {
      const result = crawler_url_parser.parse('/path', 'http://example.com');
      assert.strictEqual(result.url, 'http://example.com/path');
      assert.strictEqual(result.baseurl, 'http://example.com/');
    });

    it('should resolve relative path (./) with base URL', function() {
      const result = crawler_url_parser.parse('./path', 'http://example.com/start/');
      assert.strictEqual(result.url, 'http://example.com/start/path');
    });

    it('should resolve relative path (../) with base URL', function() {
      const result = crawler_url_parser.parse('../path', 'http://example.com/start/');
      assert.strictEqual(result.url, 'http://example.com/path');
    });
  });

  describe('URL normalization', function() {
    it('should normalize protocol-relative URLs', function() {
      const result = crawler_url_parser.parse('//example.com/path');
      assert.strictEqual(result.url, 'http://example.com/path');
    });

    it('should remove URL fragments', function() {
      const result = crawler_url_parser.parse('http://example.com/path#fragment');
      assert.strictEqual(result.url, 'http://example.com/path');
    });

    it('should add http:// to non-protocol URLs', function() {
      const result = crawler_url_parser.parse('example.com/path');
      assert.strictEqual(result.url, 'http://example.com/path');
    });
  });

  describe('Invalid URL handling', function() {
    it('should return null for undefined input', function() {
      assert.strictEqual(crawler_url_parser.parse(), null);
    });

    it('should return null for URLs with illegal characters', function() {
      assert.strictEqual(crawler_url_parser.parse('http://example.com/\x00'), null);
    });

    it('should return null for non-http(s) protocols', function() {
      assert.strictEqual(crawler_url_parser.parse('ftp://example.com'), null);
      assert.strictEqual(crawler_url_parser.parse('javascript:alert(1)'), null);
    });
  });

  describe('Query parameter handling', function() {
    it('should count query parameters correctly', function() {
      const singleParam = crawler_url_parser.parse('http://example.com?key=val');
      assert.strictEqual(singleParam.querycount, 1);

      const multiParam = crawler_url_parser.parse('http://example.com?key1=val1&key2=val2');
      assert.strictEqual(multiParam.querycount, 2);

      const noParam = crawler_url_parser.parse('http://example.com');
      assert.strictEqual(noParam.querycount, 0);
    });
  });

  describe('Edge cases', function() {
    it('should handle empty path correctly', function() {
      const result = crawler_url_parser.parse('http://example.com');
      assert.strictEqual(result.path, '/');
    });

    it('should handle localhost as special case', function() {
      const result = crawler_url_parser.parse('localhost/path');
      assert.strictEqual(result.url, 'http://localhost/path');
    });
  });
});
