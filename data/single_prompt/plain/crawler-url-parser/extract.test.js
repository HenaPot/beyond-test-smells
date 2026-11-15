const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');
const cheerio = require('cheerio');

describe('crawler_url_parser.extract', function() {
  it('should extract URLs from HTML string with relative paths', function() {
    const html = `
      <html>
        <head><base href="https://example.com"></head>
        <body>
          <a href="/about">About Us</a>
          <a href="/contact">Contact</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].url, 'https://example.com/about');
    assert.strictEqual(result[0].text, 'About Us');
    assert.strictEqual(result[1].url, 'https://example.com/contact');
    assert.strictEqual(result[1].text, 'Contact');
  });

  it('should handle absolute URLs in HTML', function() {
    const html = `
      <html>
        <body>
          <a href="https://external.com">External</a>
          <a href="https://example.com/blog">Blog</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].url, 'https://external.com');
    assert.strictEqual(result[0].text, 'External');
    assert.strictEqual(result[1].url, 'https://example.com/blog');
    assert.strictEqual(result[1].text, 'Blog');
  });

  it('should ignore javascript, mailto, and ftp links', function() {
    const html = `
      <html>
        <body>
          <a href="javascript:void(0)">JS Link</a>
          <a href="mailto:test@example.com">Email</a>
          <a href="ftp://example.com">FTP</a>
          <a href="/valid">Valid</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/valid');
  });

  it('should merge duplicate URLs with different text', function() {
    const html = `
      <html>
        <body>
          <a href="/same">First</a>
          <a href="/same">Second</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/same');
    assert.strictEqual(result[0].text, 'First Second');
  });

  it('should use embedded base URL when present', function() {
    const html = `
      <html>
        <head><base href="https://sub.example.com"></head>
        <body>
          <a href="/page">Page</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://sub.example.com/page');
  });

  it('should exclude the base URL from results', function() {
    const html = `
      <html>
        <body>
          <a href="https://example.com">Home</a>
          <a href="/about">About</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/about');
  });

  it('should work with cheerio object input', function() {
    const html = `
      <html>
        <body>
          <a href="/test">Test</a>
        </body>
      </html>
    `;
    const $ = cheerio.load(html);
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract($, sourceUrl);

    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/test');
  });

  it('should handle empty input', function() {
    const result1 = crawler_url_parser.extract('', 'https://example.com');
    const result2 = crawler_url_parser.extract('<html></html>', 'https://example.com');

    assert.strictEqual(result1.length, 0);
    assert.strictEqual(result2.length, 0);
  });
});
