const assert = require('assert');
const sinon = require('sinon');
const mime = require('mime-types');
const Response = require('/UT/dataset/express/lib/response.js'); // Assuming header function is part of Response class/module

describe('Response.header', function() {
  let response;

  beforeEach(function() {
    response = new Response();
    sinon.stub(response, 'setHeader');
    sinon.stub(response, 'set');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should set a single header with a string value', function() {
    response.header('X-Test-Header', 'test-value');
    assert(response.setHeader.calledOnceWith('X-Test-Header', 'test-value'));
  });

  it('should set a single header with an array value', function() {
    response.header('X-Test-Header', ['value1', 'value2']);
    assert(response.setHeader.calledOnceWith('X-Test-Header', ['value1', 'value2']));
  });

  it('should throw TypeError if Content-Type is set to an array', function() {
    assert.throws(() => {
      response.header('Content-Type', ['text/html', 'application/json']);
    }, TypeError, 'Content-Type cannot be set to an Array');
  });

  it('should set Content-Type with charset added', function() {
    sinon.stub(mime, 'contentType').returns('text/html; charset=utf-8');
    response.header('Content-Type', 'text/html');
    assert(response.setHeader.calledOnceWith('Content-Type', 'text/html; charset=utf-8'));
    assert(mime.contentType.calledOnceWith('text/html'));
  });

  it('should set multiple headers from an object', function() {
    const headers = {
      'X-Header-One': 'value1',
      'X-Header-Two': 'value2'
    };
    response.header(headers);
    assert(response.set.calledWith('X-Header-One', 'value1'));
    assert(response.set.calledWith('X-Header-Two', 'value2'));
  });

  it('should handle empty object input gracefully', function() {
    response.header({});
    assert(response.set.notCalled);
  });

  it('should handle null input gracefully', function() {
    response.header(null);
    assert(response.set.notCalled);
  });

  it('should handle undefined input gracefully', function() {
    response.header(undefined);
    assert(response.set.notCalled);
  });

  it('should return the response object for chaining', function() {
    const result = response.header('X-Test-Header', 'test-value');
    assert.strictEqual(result, response);
  });

  it('should handle invalid field types gracefully', function() {
    assert.doesNotThrow(() => {
      response.header(123, 'value');
    });
    assert(response.setHeader.calledOnceWith('123', 'value'));
  });

  it('should handle non-string array values correctly', function() {
    response.header('X-Test-Header', [1, true, null]);
    assert(response.setHeader.calledOnceWith('X-Test-Header', ['1', 'true', 'null']));
  });
});