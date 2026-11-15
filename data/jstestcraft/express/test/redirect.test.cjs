// Import the necessary modules for testing
const assert = require('assert');
const sinon = require('sinon');
const response = require('/UT/dataset/express/lib/response.js');

// Mock dependencies
const escapeHtml = sinon.stub();
const statuses = { message: { 302: 'Found', 301: 'Moved Permanently' } };

// Define the tests
describe('Response - redirect', function () {
  beforeEach(function () {
    // Setup a mock object to simulate `this` context within the redirect function
    this.req = { method: 'GET' };
    this.location = sinon.stub().returns({ get: sinon.stub().returns('http://example.com') });
    this.format = sinon.stub();
    this.status = sinon.stub();
    this.set = sinon.stub();
    this.end = sinon.stub();
  });

  it('should redirect with default status 302 and given URL', function () {
    response.redirect.call(this, 'http://example.com');

    assert.strictEqual(this.location.calledWith('http://example.com'), true);
    assert.strictEqual(this.format.calledOnce, true);
    assert.strictEqual(this.status.calledWith(302), true);
    assert.strictEqual(this.set.calledWith('Content-Length', 36), true);
    assert.strictEqual(this.end.calledWith('Found. Redirecting to http://example.com'), true);
  });

  it('should allow custom status code', function () {
    response.redirect.call(this, 301, 'http://example.com');

    assert.strictEqual(this.location.calledWith('http://example.com'), true);
    assert.strictEqual(this.format.calledOnce, true);
    assert.strictEqual(this.status.calledWith(301), true);
    assert.strictEqual(this.set.calledWith('Content-Length', 51), true);
    assert.strictEqual(this.end.calledWith('Moved Permanently. Redirecting to http://example.com'), true);
  });

  it('should handle text format correctly', function () {
    this.format = function (formats) { formats.text(); };

    response.redirect.call(this, 'http://example.com');

    assert.strictEqual(this.end.calledWith('Found. Redirecting to http://example.com'), true);
  });

  it('should handle html format correctly', function () {
    escapeHtml.returns('http://example.com');
    this.format = function (formats) { formats.html(); };

    response.redirect.call(this, 'http://example.com');

    assert.strictEqual(this.end.calledWith('<p>Found. Redirecting to http://example.com</p>'), true);
  });

  it('should handle default format with empty body', function () {
    this.format = function (formats) { formats.default(); };

    response.redirect.call(this, 'http://example.com');

    assert.strictEqual(this.end.calledWith(''), true);
  });

  it('should not include body in HEAD requests', function () {
    this.req.method = 'HEAD';

    response.redirect.call(this, 'http://example.com');

    assert.strictEqual(this.end.calledWith(), true); // end() called with no arguments
  });

  it('should throw error for invalid status code in text format', function () {
    assert.throws(() => {
      response.redirect.call(this, 999, 'http://example.com');
    }, Error);
  });

  it('should correctly handle a null URL', function () {
    response.redirect.call(this, null);

    assert.strictEqual(this.location.calledWith(null), true);
  });

  it('should correctly handle undefined URL', function () {
    response.redirect.call(this, undefined);

    assert.strictEqual(this.location.calledWith(undefined), true);
  });

  it('should correctly handle undefined status code', function () {
    response.redirect.call(this, undefined, 'http://example.com');

    assert.strictEqual(this.status.calledWith(302), true);
  });
});