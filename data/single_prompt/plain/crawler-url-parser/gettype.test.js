const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');
const { gettype } = crawler_url_parser;

describe('gettype', function() {
  it('should return "samelevel" for URLs at the same level', function() {
    assert.strictEqual(gettype('https://example.com/page1', 'https://example.com/page2'), 'samelevel');
    assert.strictEqual(gettype('https://example.com/blog/post', 'https://example.com/blog/entry'), 'samelevel');
    assert.strictEqual(gettype('https://example.com/index.html', 'https://example.com/about.html'), 'samelevel');
  });

  it('should return "sublevel" for URLs one level deeper', function() {
    assert.strictEqual(gettype('https://example.com/blog/post/comment', 'https://example.com/blog/post'), 'sublevel');
    assert.strictEqual(gettype('https://example.com/a/b/c', 'https://example.com/a/b'), 'sublevel');
  });

  it('should return "uplevel" for URLs one level up', function() {
    assert.strictEqual(gettype('https://example.com/blog', 'https://example.com/blog/post'), 'uplevel');
    assert.strictEqual(gettype('https://example.com/a', 'https://example.com/a/b'), 'uplevel');
  });

  it('should return "internal" for same host but different path levels', function() {
    assert.strictEqual(gettype('https://example.com/a/b/c', 'https://example.com/x/y'), 'internal');
    assert.strictEqual(gettype('https://example.com/a', 'https://example.com/x/y/z'), 'internal');
  });

  it('should return "subdomain" for URLs in deeper subdomains', function() {
    assert.strictEqual(gettype('https://sub.example.com', 'https://example.com'), 'subdomain');
    assert.strictEqual(gettype('https://a.b.example.com', 'https://a.example.com'), 'subdomain');
  });

  it('should return "updomain" for URLs in higher subdomains', function() {
    assert.strictEqual(gettype('https://example.com', 'https://sub.example.com'), 'updomain');
    assert.strictEqual(gettype('https://a.example.com', 'https://a.b.example.com'), 'updomain');
  });

  it('should return "external" for completely different domains', function() {
    assert.strictEqual(gettype('https://example.com', 'https://other.com'), 'external');
    assert.strictEqual(gettype('https://example.org', 'https://example.net'), 'external');
  });

  it('should handle index/default files as directories', function() {
    assert.strictEqual(gettype('https://example.com/blog/', 'https://example.com/blog/index.html'), 'samelevel');
    assert.strictEqual(gettype('https://example.com/blog/post/', 'https://example.com/blog/default.html'), 'samelevel');
  });

  it('should handle URL objects as well as strings', function() {
    const linkUrl = {
      host: 'example.com',
      domain: 'example.com',
      subdomain: '',
      path: '/blog/post'
    };
    const pageUrl = {
      host: 'example.com',
      domain: 'example.com',
      subdomain: '',
      path: '/blog'
    };
    assert.strictEqual(gettype(linkUrl, pageUrl), 'sublevel');
  });

  it('should handle empty paths', function() {
    assert.strictEqual(gettype('https://example.com', 'https://example.com/'), 'samelevel');
    assert.strictEqual(gettype('https://example.com/', 'https://example.com'), 'samelevel');
  });
});
