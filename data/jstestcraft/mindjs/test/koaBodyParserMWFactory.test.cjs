// Import necessary modules
const assert = require('assert');
const path = require('path');

// Assuming bodyParser is a dependency that needs to be mocked.
const bodyParser = require('body-parser');

// Import the function to be tested
const koaBodyParserMWFactory = require('/UT/dataset/mindjs/packages/platform-koa/src/middleware/index.js');

// Create a mock for the bodyParser function
function mockBodyParser(config) {
  return function mockMiddleware(ctx, next) {
    // Mock behavior for demonstration, e.g., storing config in ctx
    ctx.request.bodyConfig = config;
    return next();
  };
}

// Replace bodyParser with the mock function
bodyParser.json = mockBodyParser;

describe('koaBodyParserMWFactory', function () {
  it('should return middleware created with default configuration when no config is provided', function () {
    const middleware = koaBodyParserMWFactory();
    const ctx = { request: {} };
    const next = () => Promise.resolve();

    return middleware(ctx, next).then(() => {
      assert.deepStrictEqual(ctx.request.bodyConfig, {});
    });
  });

  it('should return middleware created with provided configuration', function () {
    const config = { limit: '10mb' };
    const middleware = koaBodyParserMWFactory(config);
    const ctx = { request: {} };
    const next = () => Promise.resolve();

    return middleware(ctx, next).then(() => {
      assert.deepStrictEqual(ctx.request.bodyConfig, config);
    });
  });

  it('should handle null config gracefully', function () {
    const middleware = koaBodyParserMWFactory(null);
    const ctx = { request: {} };
    const next = () => Promise.resolve();

    return middleware(ctx, next).then(() => {
      assert.deepStrictEqual(ctx.request.bodyConfig, {});
    });
  });

  it('should handle undefined config gracefully', function () {
    const middleware = koaBodyParserMWFactory(undefined);
    const ctx = { request: {} };
    const next = () => Promise.resolve();

    return middleware(ctx, next).then(() => {
      assert.deepStrictEqual(ctx.request.bodyConfig, {});
    });
  });

  it('should handle empty object config gracefully', function () {
    const middleware = koaBodyParserMWFactory({});
    const ctx = { request: {} };
    const next = () => Promise.resolve();

    return middleware(ctx, next).then(() => {
      assert.deepStrictEqual(ctx.request.bodyConfig, {});
    });
  });

  it('should throw an error if bodyParser throws', function () {
    const faultyBodyParser = () => {
      throw new Error('Body parser error');
    };

    // Temporarily override bodyParser for this test
    const originalBodyParser = bodyParser.json;
    bodyParser.json = faultyBodyParser;

    assert.throws(() => {
      koaBodyParserMWFactory({});
    }, /Body parser error/);

    // Restore original bodyParser
    bodyParser.json = originalBodyParser;
  });
});