// Test Suite for initMiddlewareOn function

// Import necessary modules and functions
const assert = require('assert');
const path = require('path');
const { initMiddlewareOn } = require('/UT/dataset/mindjs/packages/platform-koa/src/utils/index');
const sinon = require('sinon');

// Helper functions for testing
function toArray(value) {
  return Array.isArray(value) ? value : [value];
}

function isFunction(value) {
  return typeof value === 'function';
}

async function invokeOn(receiver, method, arg) {
  return receiver[method](arg);
}

describe('initMiddlewareOn', function () {
  
  let middlewareReceiver;

  beforeEach(function () {
    middlewareReceiver = {
      use: sinon.stub().resolves()
    };
  });

  it('should invoke middleware functions on receiver', async function () {
    const middleware = [sinon.fake(), sinon.fake()];
    await initMiddlewareOn(middlewareReceiver, middleware);

    assert.strictEqual(middlewareReceiver.use.callCount, middleware.length);
    middleware.forEach((mw, i) => {
      assert.strictEqual(middlewareReceiver.use.getCall(i).args[0], mw);
    });
  });

  it('should handle empty middleware array', async function () {
    const middleware = [];
    await initMiddlewareOn(middlewareReceiver, middleware);

    assert.strictEqual(middlewareReceiver.use.callCount, 0);
  });

  it('should ignore non-function middleware', async function () {
    const middleware = [null, undefined, 'string', 123, {}, []];
    await initMiddlewareOn(middlewareReceiver, middleware);

    assert.strictEqual(middlewareReceiver.use.callCount, 0);
  });

  it('should handle mixed valid and invalid middleware', async function () {
    const validMiddleware = sinon.fake();
    const middleware = [null, validMiddleware, 123];
    await initMiddlewareOn(middlewareReceiver, middleware);

    assert.strictEqual(middlewareReceiver.use.callCount, 1);
    assert.strictEqual(middlewareReceiver.use.getCall(0).args[0], validMiddleware);
  });

  it('should reject if invoking middleware throws', async function () {
    const middleware = [sinon.stub().throws(new Error('Test error'))];
    middlewareReceiver.use.rejects(new Error('Test error'));

    await assert.rejects(() => initMiddlewareOn(middlewareReceiver, middleware), {
      name: 'Error',
      message: 'Test error'
    });
  });

  it('should handle middleware as single function', async function () {
    const middleware = sinon.fake();
    await initMiddlewareOn(middlewareReceiver, middleware);

    assert.strictEqual(middlewareReceiver.use.callCount, 1);
    assert.strictEqual(middlewareReceiver.use.getCall(0).args[0], middleware);
  });

  afterEach(function () {
    sinon.restore();
  });
});