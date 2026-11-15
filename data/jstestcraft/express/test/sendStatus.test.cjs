// Import the required modules
const assert = require('assert');
const path = require('path');
const proxyquire = require('proxyquire');

// Mock 'statuses' module
const mockStatuses = {
  message: {
    200: 'OK',
    404: 'Not Found',
    500: 'Internal Server Error'
  }
};

// Use proxyquire to mock dependencies
const response = proxyquire('/UT/dataset/express/lib/response.js', {
  'statuses': mockStatuses
});

// Define a mock context for 'this'
function createMockRes() {
  return {
    status: function(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    type: function(contentType) {
      this.contentType = contentType;
      return this;
    },
    send: function(body) {
      this.body = body;
      return this;
    }
  };
}

describe('sendStatus', function() {
  it('should set status, type, and send the correct message for known status code', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus(200);

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, 'OK');
  });

  it('should set status, type, and send the string of status code for unknown status code', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus(999);

    assert.strictEqual(res.statusCode, 999);
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, '999');
  });

  it('should handle non-existent status code gracefully', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus(666);

    assert.strictEqual(res.statusCode, 666);
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, '666');
  });

  it('should handle edge case of status code 0', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus(0);

    assert.strictEqual(res.statusCode, 0);
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, '0');
  });

  it('should handle null as status code', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus(null);

    assert.strictEqual(res.statusCode, null);
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, 'null');
  });

  it('should handle undefined as status code', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus(undefined);

    assert.strictEqual(res.statusCode, undefined);
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, 'undefined');
  });

  it('should handle negative status code', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus(-1);

    assert.strictEqual(res.statusCode, -1);
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, '-1');
  });

  it('should handle large status code', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus(999999);

    assert.strictEqual(res.statusCode, 999999);
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, '999999');
  });

  it('should handle non-numeric status code', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus('abc');

    assert.strictEqual(res.statusCode, 'abc');
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, 'abc');
  });

  it('should handle NaN as status code', function() {
    const res = createMockRes();
    const sendStatus = response.sendStatus.bind(res);

    sendStatus(NaN);

    assert.strictEqual(res.statusCode, NaN);
    assert.strictEqual(res.contentType, 'txt');
    assert.strictEqual(res.body, 'NaN');
  });
});