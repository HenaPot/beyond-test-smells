// Import necessary modules for testing
const assert = require('assert');
const path = require('path');
const { describe, it } = require('mocha');

// Absolute path import of the file containing the function
const { attachment } = require('/UT/dataset/express/lib/response.js');

// Mock implementation of required dependencies
function mockSet(header, value) {
  this.headers[header] = value;
}

function mockType(type) {
  this.contentType = type;
}

function mockContentDisposition(filename) {
  return `attachment${filename ? `; filename="${filename}"` : ''}`;
}

// Mock class to simulate 'this' context
class ResponseMock {
  constructor() {
    this.headers = {};
    this.contentType = '';
  }

  set = mockSet;
  type = mockType;
}

// Test suite for the `attachment` function
describe('attachment', function () {
  it('should set Content-Disposition with a filename', function () {
    const res = new ResponseMock();
    const filename = 'example.txt';

    attachment.call(res, filename);

    assert.strictEqual(res.headers['Content-Disposition'], mockContentDisposition(filename));
    assert.strictEqual(res.contentType, path.extname(filename));
  });

  it('should set Content-Disposition without a filename', function () {
    const res = new ResponseMock();

    attachment.call(res, null);

    assert.strictEqual(res.headers['Content-Disposition'], mockContentDisposition(null));
    assert.strictEqual(res.contentType, '');
  });

  it('should handle empty filename', function () {
    const res = new ResponseMock();
    const filename = '';

    attachment.call(res, filename);

    assert.strictEqual(res.headers['Content-Disposition'], mockContentDisposition(filename));
    assert.strictEqual(res.contentType, '');
  });

  it('should handle undefined filename', function () {
    const res = new ResponseMock();

    attachment.call(res, undefined);

    assert.strictEqual(res.headers['Content-Disposition'], mockContentDisposition(undefined));
    assert.strictEqual(res.contentType, '');
  });

  it('should handle non-string filename', function () {
    const res = new ResponseMock();
    const filename = 12345;

    attachment.call(res, filename);

    assert.strictEqual(res.headers['Content-Disposition'], mockContentDisposition(filename));
    assert.strictEqual(res.contentType, path.extname(String(filename)));
  });

  it('should handle special characters in filename', function () {
    const res = new ResponseMock();
    const filename = 'test%20file.txt';

    attachment.call(res, filename);

    assert.strictEqual(res.headers['Content-Disposition'], mockContentDisposition(filename));
    assert.strictEqual(res.contentType, path.extname(filename));
  });

  it('should handle very long filenames', function () {
    const res = new ResponseMock();
    const filename = 'a'.repeat(1000) + '.txt';

    attachment.call(res, filename);

    assert.strictEqual(res.headers['Content-Disposition'], mockContentDisposition(filename));
    assert.strictEqual(res.contentType, path.extname(filename));
  });

  it('should throw an error for non-callable `this`', function () {
    assert.throws(() => attachment.call(null, 'test.txt'), Error);
  });
});