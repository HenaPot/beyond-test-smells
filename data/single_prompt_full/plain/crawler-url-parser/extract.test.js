const assert = require('assert');
const crawler_url_parser = require('crawler-url-parser');
const cheerio = require('cheerio');

describe('crawler_url_parser.extract', function() {
  it('should extract valid URLs from HTML string', function() {
    const html = `
      <html>
        <head><base href="https://example.com"></head>
        <body>
          <a href="/page1">Page 1</a>
          <a href="https://other.com/page2">Page 2</a>
          <a href="#anchor">Anchor</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].url, 'https://example.com/page1');
    assert.strictEqual(result[0].text, 'Page 1');
    assert.strictEqual(result[1].url, 'https://other.com/page2');
    assert.strictEqual(result[1].text, 'Page 2');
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
    assert.strictEqual(result[0].text, 'Valid');
  });

  it('should combine text for duplicate URLs', function() {
    const html = `
      <html>
        <body>
          <a href="/same-url">Link 1</a>
          <a href="/same-url">Link 2</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/same-url');
    assert.strictEqual(result[0].text, 'Link 1 Link 2');
  });

  it('should use the embedded base URL when available', function() {
    const html = `
      <html>
        <head><base href="https://base.example.com"></head>
        <body>
          <a href="/relative">Relative</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://original.example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://base.example.com/relative');
  });

  it('should work with pre-parsed cheerio object', function() {
    const html = '<a href="/test">Test</a>';
    const $ = cheerio.load(html);
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract($, sourceUrl);

    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/test');
    assert.strictEqual(result[0].text, 'Test');
  });

  it('should exclude the base URL from results', function() {
    const html = `
      <html>
        <body>
          <a href="/">Home</a>
          <a href="/other">Other</a>
        </body>
      </html>
    `;
    const sourceUrl = 'https://example.com/';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].url, 'https://example.com/other');
    assert.strictEqual(result[0].text, 'Other');
  });

  it('should return empty array for HTML with no valid links', function() {
    const html = '<html><body></body></html>';
    const sourceUrl = 'https://example.com';
    const result = crawler_url_parser.extract(html, sourceUrl);

    assert.strictEqual(result.length, 0);
  });
});
