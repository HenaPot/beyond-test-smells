const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');
const { gettype } = crawler_url_parser;

describe('gettype', function() {
  describe('same host tests', function() {
    it('should return "samelevel" for URLs at same level', function() {
      assert.strictEqual(gettype('https://example.com/page1', 'https://example.com/page2'), 'samelevel');
      assert.strictEqual(gettype('https://example.com/blog/post', 'https://example.com/blog/article'), 'samelevel');
    });

    it('should return "sublevel" for URLs one level deeper', function() {
      assert.strictEqual(gettype('https://example.com/blog/post/comment', 'https://example.com/blog/post'), 'sublevel');
      assert.strictEqual(gettype('https://example.com/a/b/c', 'https://example.com/a/b'), 'sublevel');
    });

    it('should return "uplevel" for URLs one level up', function() {
      assert.strictEqual(gettype('https://example.com/blog', 'https://example.com/blog/post'), 'uplevel');
      assert.strictEqual(gettype('https://example.com/a', 'https://example.com/a/b'), 'uplevel');
    });

    it('should return "internal" for other same-host URLs', function() {
      assert.strictEqual(gettype('https://example.com/a/b/c', 'https://example.com/x/y/z'), 'internal');
      assert.strictEqual(gettype('https://example.com/foo', 'https://example.com/bar/baz'), 'internal');
    });

    it('should handle index files as directories', function() {
      assert.strictEqual(gettype('https://example.com/blog/index.html', 'https://example.com/blog/post'), 'uplevel');
      assert.strictEqual(gettype('https://example.com/blog/post/default.php', 'https://example.com/blog/post/comment'), 'uplevel');
      assert.strictEqual(gettype('https://example.com/blog/post/comment', 'https://example.com/blog/index.html'), 'sublevel');
    });
  });

  describe('same domain tests', function() {
    it('should return "updomain" for fewer subdomains', function() {
      assert.strictEqual(gettype('https://example.com', 'https://www.example.com'), 'updomain');
      assert.strictEqual(gettype('https://blog.example.com', 'https://sub.blog.example.com'), 'updomain');
    });

    it('should return "subdomain" for more subdomains', function() {
      assert.strictEqual(gettype('https://www.example.com', 'https://example.com'), 'subdomain');
      assert.strictEqual(gettype('https://sub.blog.example.com', 'https://blog.example.com'), 'subdomain');
    });

    it('should return "subdomain" for same number of subdomains', function() {
      assert.strictEqual(gettype('https://www.example.com', 'https://blog.example.com'), 'subdomain');
      assert.strictEqual(gettype('https://a.b.example.com', 'https://x.y.example.com'), 'subdomain');
    });
  });

  describe('external tests', function() {
    it('should return "external" for different domains', function() {
      assert.strictEqual(gettype('https://example.com', 'https://different.com'), 'external');
      assert.strictEqual(gettype('https://example.org/blog', 'https://example.com/blog'), 'external');
    });

    it('should return "external" for different TLDs of same base domain', function() {
      assert.strictEqual(gettype('https://example.com', 'https://example.net'), 'external');
      assert.strictEqual(gettype('https://example.co.uk', 'https://example.com'), 'external');
    });
  });

  describe('edge cases', function() {
    it('should handle empty paths', function() {
      assert.strictEqual(gettype('https://example.com', 'https://example.com/'), 'samelevel');
      assert.strictEqual(gettype('https://example.com/', 'https://example.com/page'), 'uplevel');
    });

    it('should handle parsed URL objects', function() {
      const linkUrl = { host: 'example.com', path: '/page' };
      const pageUrl = { host: 'example.com', path: '/' };
      assert.strictEqual(gettype(linkUrl, pageUrl), 'uplevel');
    });

    it('should handle malformed URLs', function() {
      assert.strictEqual(gettype('/relative/path', 'https://example.com'), 'external');
      assert.strictEqual(gettype('invalid-url', 'https://example.com'), 'external');
    });
  });
});
