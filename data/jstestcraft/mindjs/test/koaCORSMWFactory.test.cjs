const assert = require('assert');
const path = require('path');
const proxyquire = require('proxyquire');
const sinon = require('sinon');

// Import the module to be tested with proxyquire to allow mocking dependencies
const { koaCORSMWFactory } = proxyquire('/UT/dataset/mindjs/packages/platform-koa/src/middleware/index.js', {
  'cors': sinon.stub().returns('actual_cors_middleware')
});

// Stub middleware to use in tests
const stubMiddleware = 'stub_middleware';

describe('koaCORSMWFactory', function() {
  it('should return stubMiddleware when corsConfig is undefined', function() {
    const result = koaCORSMWFactory(undefined);
    assert.strictEqual(result, stubMiddleware);
  });

  it('should return stubMiddleware when corsConfig is null', function() {
    const result = koaCORSMWFactory(null);
    assert.strictEqual(result, stubMiddleware);
  });

  it('should return stubMiddleware when corsConfig is false', function() {
    const result = koaCORSMWFactory(false);
    assert.strictEqual(result, stubMiddleware);
  });

  it('should call and return the result of cors with valid corsConfig', function() {
    const validConfig = { origin: '*' };
    const result = koaCORSMWFactory(validConfig);
    assert.strictEqual(result, 'actual_cors_middleware');
  });

  it('should throw an error if cors throws an unexpected error', function() {
    const errorThrowingCors = sinon.stub().throws(new Error('Unexpected error'));
    const koaCORSMWFactoryWithError = proxyquire('/UT/dataset/mindjs/packages/platform-koa/src/middleware/index.js', {
      'cors': errorThrowingCors
    }).koaCORSMWFactory;

    assert.throws(() => {
      koaCORSMWFactoryWithError({ origin: '*' });
    }, /Unexpected error/);
  });
});