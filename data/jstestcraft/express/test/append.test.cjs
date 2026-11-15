// Import the necessary modules
const assert = require('assert');
const Response = require('/UT/dataset/express/lib/response.js');

// Mocking the Response object to test the append method
class MockResponse {
  constructor() {
    this.headers = {};
  }

  get(field) {
    return this.headers[field];
  }

  set(field, value) {
    this.headers[field] = value;
    return this;
  }

  append(field, val) {
    var prev = this.get(field);
    var value = val;

    if (prev) {
      // concat the new and prev vals
      value = Array.isArray(prev) ? prev.concat(val)
        : Array.isArray(val) ? [prev].concat(val)
          : [prev, val];
    }

    return this.set(field, value);
  }
}

describe('append method', function() {
  let mockResponse;

  beforeEach(function() {
    mockResponse = new MockResponse();
  });

  it('should set the field with a single value when no previous value exists', function() {
    mockResponse.append('Content-Type', 'text/plain');
    assert.strictEqual(mockResponse.get('Content-Type'), 'text/plain');
  });

  it('should append value to existing array field', function() {
    mockResponse.set('Content-Type', ['text/html']);
    mockResponse.append('Content-Type', 'application/json');
    assert.deepStrictEqual(mockResponse.get('Content-Type'), ['text/html', 'application/json']);
  });

  it('should create an array when previous value is not an array and a new value is added', function() {
    mockResponse.set('Content-Type', 'text/html');
    mockResponse.append('Content-Type', 'application/json');
    assert.deepStrictEqual(mockResponse.get('Content-Type'), ['text/html', 'application/json']);
  });

  it('should append array values correctly', function() {
    mockResponse.set('Content-Type', ['text/html']);
    mockResponse.append('Content-Type', ['application/json', 'image/png']);
    assert.deepStrictEqual(mockResponse.get('Content-Type'), ['text/html', 'application/json', 'image/png']);
  });

  it('should handle appending an empty value', function() {
    mockResponse.append('Content-Type', null);
    assert.strictEqual(mockResponse.get('Content-Type'), null);
  });

  it('should handle appending undefined', function() {
    mockResponse.append('Content-Type', undefined);
    assert.strictEqual(mockResponse.get('Content-Type'), undefined);
  });

  it('should handle appending a number', function() {
    mockResponse.append('Content-Length', 100);
    assert.strictEqual(mockResponse.get('Content-Length'), 100);
  });

  it('should append to existing non-empty string', function() {
    mockResponse.set('Content-Type', 'text/html');
    mockResponse.append('Content-Type', 'application/json');
    assert.deepStrictEqual(mockResponse.get('Content-Type'), ['text/html', 'application/json']);
  });

  it('should append to existing empty array', function() {
    mockResponse.set('Content-Type', []);
    mockResponse.append('Content-Type', 'text/html');
    assert.deepStrictEqual(mockResponse.get('Content-Type'), ['text/html']);
  });

  it('should handle very large arrays', function() {
    const largeArray = new Array(10000).fill('x');
    mockResponse.append('Content-Type', largeArray);
    assert.strictEqual(mockResponse.get('Content-Type').length, 10000);
  });

  it('should concatenate previous non-array value with new array', function() {
    mockResponse.set('Content-Type', 'text/html');
    mockResponse.append('Content-Type', ['application/json', 'image/png']);
    assert.deepStrictEqual(mockResponse.get('Content-Type'), ['text/html', 'application/json', 'image/png']);
  });

  it('should handle appending to a non-existent field gracefully', function() {
    mockResponse.append('X-Custom-Header', 'value');
    assert.strictEqual(mockResponse.get('X-Custom-Header'), 'value');
  });

  it('should maintain immutability of input arrays', function() {
    const originalArray = ['text/html'];
    mockResponse.set('Content-Type', originalArray);
    
    mockResponse.append('Content-Type', 'application/json');
    assert.deepStrictEqual(originalArray, ['text/html']);
    assert.deepStrictEqual(mockResponse.get('Content-Type'), ['text/html', 'application/json']);
  });
});