const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');

describe('gettype', function() {
  describe('same host tests', function() {
    it('should return "samelevel" for URLs at same level', function() {
      const page = 'https://example.com/path/to/page';
      const link = 'https://example.com/path/to/other';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'samelevel');
    });

    it('should return "sublevel" for deeper links', function() {
      const page = 'https://example.com/path/to';
      const link = 'https://example.com/path/to/page';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'sublevel');
    });

    it('should return "uplevel" for shallower links', function() {
      const page = 'https://example.com/path/to/page';
      const link = 'https://example.com/path/to';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'uplevel');
    });

    it('should return "internal" for same host with no clear path relation', function() {
      const page = 'https://example.com/path/one';
      const link = 'https://example.com/path/two';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'internal');
    });

    it('should normalize index/default files in paths', function() {
      const page = 'https://example.com/path/index.html';
      const link = 'https://example.com/path/other.html';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'samelevel');
    });
  });

  describe('subdomain tests', function() {
    it('should return "subdomain" for deeper subdomains', function() {
      const page = 'https://sub.example.com';
      const link = 'https://sub.sub.example.com';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'subdomain');
    });

    it('should return "updomain" for shallower subdomains', function() {
      const page = 'https://sub.sub.example.com';
      const link = 'https://sub.example.com';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'updomain');
    });

    it('should return "subdomain" for same domain with same subdomain count', function() {
      const page = 'https://one.example.com';
      const link = 'https://two.example.com';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'subdomain');
    });
  });

  describe('external tests', function() {
    it('should return "external" for different domains', function() {
      const page = 'https://example.com';
      const link = 'https://different.com';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'external');
    });

    it('should return "external" for different TLDs', function() {
      const page = 'https://example.com';
      const link = 'https://example.org';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'external');
    });
  });

  describe('edge cases', function() {
    it('should handle empty paths', function() {
      const page = 'https://example.com';
      const link = 'https://example.com/path';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'sublevel');
    });

    it('should handle parsed URL objects', function() {
      const page = { host: 'example.com', path: '/path/to' };
      const link = { host: 'example.com', path: '/path/to/page' };
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'sublevel');
    });

    it('should handle missing subdomains', function() {
      const page = 'https://example.com';
      const link = 'https://sub.example.com';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'subdomain');
    });

    it('should handle root path vs no path', function() {
      const page = 'https://example.com/';
      const link = 'https://example.com';
      assert.strictEqual(crawler_url_parser.gettype(link, page), 'samelevel');
    });
  });
});
