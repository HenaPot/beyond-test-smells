const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');
const { gettype } = crawler_url_parser;

describe('gettype', function() {
  describe('same host comparisons', function() {
    it('should return "samelevel" for same directory level', function() {
      assert.strictEqual(gettype('https://example.com/blog/post', 'https://example.com/blog/page'), 'samelevel');
    });

    it('should return "sublevel" for deeper path', function() {
      assert.strictEqual(gettype('https://example.com/blog/post/comments', 'https://example.com/blog/post'), 'sublevel');
    });

    it('should return "uplevel" for higher path', function() {
      assert.strictEqual(gettype('https://example.com/blog', 'https://example.com/blog/post'), 'uplevel');
    });

    it('should return "internal" for same host but unrelated paths', function() {
      assert.strictEqual(gettype('https://example.com/about', 'https://example.com/contact'), 'internal');
    });

    it('should handle index/default files as directories', function() {
      assert.strictEqual(gettype('https://example.com/blog/', 'https://example.com/blog/index.html'), 'samelevel');
      assert.strictEqual(gettype('https://example.com/blog/post/', 'https://example.com/blog/default.php'), 'uplevel');
    });

    it('should handle empty paths', function() {
      assert.strictEqual(gettype('https://example.com', 'https://example.com/'), 'samelevel');
      assert.strictEqual(gettype('https://example.com/blog', 'https://example.com'), 'uplevel');
    });
  });

  describe('same domain comparisons', function() {
    it('should return "subdomain" for longer subdomain', function() {
      assert.strictEqual(gettype('https://sub.example.com', 'https://example.com'), 'subdomain');
    });

    it('should return "updomain" for shorter subdomain', function() {
      assert.strictEqual(gettype('https://example.com', 'https://sub.example.com'), 'updomain');
    });

    it('should handle www as subdomain', function() {
      assert.strictEqual(gettype('https://www.example.com', 'https://example.com'), 'subdomain');
      assert.strictEqual(gettype('https://example.com', 'https://www.example.com'), 'updomain');
    });

    it('should handle multiple subdomains', function() {
      assert.strictEqual(gettype('https://a.b.example.com', 'https://b.example.com'), 'updomain');
      assert.strictEqual(gettype('https://a.b.example.com', 'https://example.com'), 'subdomain');
    });
  });

  describe('external comparisons', function() {
    it('should return "external" for different domains', function() {
      assert.strictEqual(gettype('https://example.com', 'https://different.com'), 'external');
    });

    it('should return "external" for different TLDs', function() {
      assert.strictEqual(gettype('https://example.com', 'https://example.org'), 'external');
    });
  });

  describe('input handling', function() {
    it('should handle string and parsed URL objects', function() {
      const parsedUrl = crawler_url_parser.parse('https://example.com/blog');
      assert.strictEqual(gettype(parsedUrl, 'https://example.com/about'), 'internal');
      assert.strictEqual(gettype('https://example.com/about', parsedUrl), 'internal');
    });

    it('should handle URLs without protocol', function() {
      assert.strictEqual(gettype('example.com/blog', 'example.com/about'), 'internal');
      assert.strictEqual(gettype('//example.com/blog', '//example.com/about'), 'internal');
    });
  });
});
