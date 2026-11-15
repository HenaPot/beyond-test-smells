const assert = require('assert');
const cheerio = require('cheerio');
const crawler_url_parser = require('crawler-url-parser');

describe('crawler_url_parser.extract', function() {
  it('should extract links from HTML string', function() {
    const html = `
      <html>
        <body>
          <a href="https://example.com/page1">Page 1</a>
          <a href="/page2">Page 2</a>
        </body>
      </html>
    `;
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.equal(result.length, 2);
    assert.deepEqual(result[0], {
      url: 'https://example.com/page1',
      text: 'Page 1',
      type: 'internal' // assuming gettype classifies same domain as internal
    });
    assert.deepEqual(result[1], {
      url: 'https://example.com/page2',
      text: 'Page 2',
      type: 'internal'
    });
  });

  it('should accept cheerio object input', function() {
    const html = `<a href="/test">Test</a>`;
    const $ = cheerio.load(html);
    const result = crawler_url_parser.extract($, 'https://example.com');
    
    assert.equal(result.length, 1);
    assert.equal(result[0].url, 'https://example.com/test');
  });

  it('should respect base tag URLs', function() {
    const html = `
      <html>
        <head><base href="https://base.example.com/"></head>
        <body>
          <a href="path">Test</a>
        </body>
      </html>
    `;
    const result = crawler_url_parser.extract(html, 'https://original.example.com');
    
    assert.equal(result[0].url, 'https://base.example.com/path');
  });

  it('should ignore invalid URLs', function() {
    const html = `
      <a href="javascript:void(0)">JS</a>
      <a href="mailto:test@example.com">Email</a>
      <a href="ftp://example.com">FTP</a>
      <a href="#anchor">Anchor</a>
      <a href="">Empty</a>
    `;
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.equal(result.length, 0);
  });

  it('should merge duplicate URLs with different text', function() {
    const html = `
      <a href="/same">First</a>
      <a href="/same">Second</a>
    `;
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.equal(result.length, 1);
    assert.equal(result[0].text, 'First Second');
  });

  it('should handle relative URLs correctly', function() {
    const html = `
      <a href="relative">Relative</a>
      <a href="/absolute">Absolute</a>
      <a href="//protocol-relative">Protocol Relative</a>
    `;
    const result = crawler_url_parser.extract(html, 'https://example.com/base/');
    
    assert.equal(result.length, 3);
    assert.equal(result[0].url, 'https://example.com/base/relative');
    assert.equal(result[1].url, 'https://example.com/absolute');
    assert.equal(result[2].url, 'https://protocol-relative');
  });

  it('should remove the base URL from results', function() {
    const html = `<a href="https://example.com">Home</a>`;
    const result = crawler_url_parser.extract(html, 'https://example.com');
    
    assert.equal(result.length, 0);
  });

  it('should handle empty input gracefully', function() {
    const emptyString = crawler_url_parser.extract('', 'https://example.com');
    const nullInput = crawler_url_parser.extract(null, 'https://example.com');
    
    assert.deepEqual(emptyString, []);
    assert.deepEqual(nullInput, []);
  });
});
