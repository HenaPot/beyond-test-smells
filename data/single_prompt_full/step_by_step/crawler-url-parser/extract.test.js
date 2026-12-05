const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');
const cheerio = require('cheerio');

describe('crawler_url_parser.extract', function() {
  it('should extract absolute URLs with their text', function() {
    const html = '<a href="https://example.com/page1">Page 1</a>';
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/page1');
    assert.strictEqual(result[0].text, 'Page 1');
    assert.strictEqual(result[0].type, 'internal');
  });

  it('should resolve relative URLs against base URL', function() {
    const html = '<a href="/about">About</a>';
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/about');
    assert.strictEqual(result[0].text, 'About');
  });

  it('should use <base> tag URL when present', function() {
    const html = `
      <base href="https://sub.example.com/">
      <a href="contact">Contact</a>
    `;
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://sub.example.com/contact');
  });

  it('should filter out invalid URLs', function() {
    const html = `
      <a href="mailto:test@example.com">Email</a>
      <a href="javascript:void(0)">JS Link</a>
      <a href="#">Empty</a>
    `;
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.strictEqual(result.length, 0);
  });

  it('should concatenate text for duplicate URLs', function() {
    const html = `
      <a href="/same">First</a>
      <a href="/same">Second</a>
    `;
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].text, 'First Second');
  });

  it('should classify URL types correctly', function() {
    const html = `
      <a href="/internal">Internal</a>
      <a href="https://external.com">External</a>
      <a href="//example.com/protocol-relative">Protocol Relative</a>
    `;
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    const internal = result.find(l => l.url.includes('/internal'));
    const external = result.find(l => l.url.includes('external.com'));
    const protocolRelative = result.find(l => l.url.includes('//example.com'));
    
    assert.strictEqual(internal.type, 'internal');
    assert.strictEqual(external.type, 'external');
    assert.strictEqual(protocolRelative.type, 'internal');
  });

  it('should work with cheerio object input', function() {
    const $ = cheerio.load('<a href="/cheerio">Cheerio</a>');
    const result = crawler_url_parser.extract($, 'https://example.com');
    
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/cheerio');
  });

  it('should return empty array for empty input', function() {
    const result1 = crawler_url_parser.extract('', 'https://example.com');
    const result2 = crawler_url_parser.extract('<div>No links</div>', 'https://example.com');
    
    assert.strictEqual(result1.length, 0);
    assert.strictEqual(result2.length, 0);
  });

  it('should remove base URL from results', function() {
    const html = `
      <a href="https://example.com">Home</a>
      <a href="/about">About</a>
    `;
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/about');
  });
});
