const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');
const URL = require('url');

describe('crawler_url_parser.parse', function() {
  describe('basic URL parsing', function() {
    it('should parse a complete HTTP URL', function() {
      const result = crawler_url_parser.parse('http://example.com/path?foo=bar');
      
      assert.strictEqual(result.url, 'http://example.com/path?foo=bar');
      assert.strictEqual(result.protocol, 'http:');
      assert.strictEqual(result.host, 'example.com');
      assert.strictEqual(result.domain, 'example.com');
      assert.strictEqual(result.subdomain, null);
      assert.strictEqual(result.path, '/path');
      assert.strictEqual(result.search, '?foo=bar');
      assert.strictEqual(result.querycount, 1);
    });

    it('should parse a complete HTTPS URL', function() {
      const result = crawler_url_parser.parse('https://sub.example.com/path?foo=bar&baz=qux');
      
      assert.strictEqual(result.url, 'https://sub.example.com/path?foo=bar&baz=qux');
      assert.strictEqual(result.protocol, 'https:');
      assert.strictEqual(result.host, 'sub.example.com');
      assert.strictEqual(result.domain, 'example.com');
      assert.strictEqual(result.subdomain, 'sub');
      assert.strictEqual(result.path, '/path');
      assert.strictEqual(result.search, '?foo=bar&baz=qux');
      assert.strictEqual(result.querycount, 2);
    });

    it('should parse a URL without path', function() {
      const result = crawler_url_parser.parse('https://example.com');
      
      assert.strictEqual(result.url, 'https://example.com/');
      assert.strictEqual(result.path, '/');
      assert.strictEqual(result.search, null);
      assert.strictEqual(result.querycount, 0);
    });

    it('should parse a URL with double slashes prefix', function() {
      const result = crawler_url_parser.parse('//example.com/path');
      
      assert.strictEqual(result.url, 'http://example.com/path');
      assert.strictEqual(result.protocol, 'http:');
    });
  });

  describe('relative URL parsing', function() {
    it('should resolve relative URLs against a base URL', function() {
      const result = crawler_url_parser.parse('/path', 'http://example.com/base');
      
      assert.strictEqual(result.url, 'http://example.com/path');
      assert.strictEqual(result.baseurl, 'http://example.com/base');
    });

    it('should resolve dot-relative URLs against a base URL', function() {
      const result = crawler_url_parser.parse('../path', 'http://example.com/base/');
      
      assert.strictEqual(result.url, 'http://example.com/path');
    });

    it('should resolve relative URLs without protocol', function() {
      const result = crawler_url_parser.parse('path', 'http://example.com/base/');
      
      assert.strictEqual(result.url, 'http://example.com/base/path');
    });
  });

  describe('edge cases and error handling', function() {
    it('should return null for undefined input', function() {
      const result = crawler_url_parser.parse();
      assert.strictEqual(result, null);
    });

    it('should return null for invalid protocol', function() {
      const result = crawler_url_parser.parse('ftp://example.com');
      assert.strictEqual(result, null);
    });

    it('should return null for URLs with illegal characters', function() {
      const result = crawler_url_parser.parse('http://example.com/\x00');
      assert.strictEqual(result, null);
    });

    it('should strip fragments from URLs', function() {
      const result = crawler_url_parser.parse('http://example.com/path#fragment');
      assert.strictEqual(result.url, 'http://example.com/path');
      assert.strictEqual(result.search, null);
    });

    it('should handle URLs with query parameters but no path', function() {
      const result = crawler_url_parser.parse('http://example.com?foo=bar');
      assert.strictEqual(result.url, 'http://example.com/?foo=bar');
      assert.strictEqual(result.path, '/');
      assert.strictEqual(result.search, '?foo=bar');
      assert.strictEqual(result.querycount, 1);
    });
  });

  describe('domain parsing', function() {
    it('should correctly parse subdomains', function() {
      const result = crawler_url_parser.parse('http://sub.sub.example.com');
      assert.strictEqual(result.domain, 'example.com');
      assert.strictEqual(result.subdomain, 'sub.sub');
    });

    it('should handle TLD-only domains', function() {
      const result = crawler_url_parser.parse('http://com');
      assert.strictEqual(result.domain, 'com');
      assert.strictEqual(result.subdomain, null);
    });
  });
});
