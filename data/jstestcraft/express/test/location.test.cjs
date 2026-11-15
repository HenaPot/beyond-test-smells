// Import necessary modules
const assert = require('assert');
const mock = require('mock-require');
const path = require('path');

// Mock encodeUrl function
function mockEncodeUrl(url) {
  return `encoded:${url}`;
}

// Import the function to be tested
const responsePath = path.resolve('/UT/dataset/express/lib/response.js');
mock(responsePath, {
  encodeUrl: mockEncodeUrl
});
const { location } = require(responsePath);

describe('location', function() {
  let context;

  beforeEach(function() {
    // Mock the context object with a 'set' method
    context = {
      set: function(header, value) {
        this.headers = this.headers || {};
        this.headers[header] = value;
      },
      headers: {}
    };
  });

  it('should set the Location header with encoded URL', function() {
    const url = '/some/path';
    location.call(context, url);
    assert.strictEqual(context.headers['Location'], mockEncodeUrl(url));
  });

  it('should handle null URL input gracefully', function() {
    location.call(context, null);
    assert.strictEqual(context.headers['Location'], mockEncodeUrl('null'));
  });

  it('should handle undefined URL input gracefully', function() {
    location.call(context, undefined);
    assert.strictEqual(context.headers['Location'], mockEncodeUrl('undefined'));
  });

  it('should handle empty string URL', function() {
    location.call(context, '');
    assert.strictEqual(context.headers['Location'], mockEncodeUrl(''));
  });

  it('should handle URLs with special characters', function() {
    const url = '/path/with/special?chars=*&value';
    location.call(context, url);
    assert.strictEqual(context.headers['Location'], mockEncodeUrl(url));
  });

  it('should handle very long URLs', function() {
    const longUrl = '/'.repeat(1000);
    location.call(context, longUrl);
    assert.strictEqual(context.headers['Location'], mockEncodeUrl(longUrl));
  });

  it('should throw error if set method is not available', function() {
    delete context.set;
    assert.throws(() => location.call(context, '/path'), {
      name: 'TypeError',
      message: /Cannot read (properties|property) 'set' of (undefined|null)/
    });
  });

  it('should handle different data types as URL input', function() {
    const numberUrl = 42;
    location.call(context, numberUrl);
    assert.strictEqual(context.headers['Location'], mockEncodeUrl(String(numberUrl)));

    const booleanUrl = true;
    location.call(context, booleanUrl);
    assert.strictEqual(context.headers['Location'], mockEncodeUrl(String(booleanUrl)));

    const objectUrl = { path: '/object/path' };
    location.call(context, objectUrl);
    assert.strictEqual(context.headers['Location'], mockEncodeUrl(String(objectUrl)));
  });
});

// Cleanup mock
mock.stop(responsePath);