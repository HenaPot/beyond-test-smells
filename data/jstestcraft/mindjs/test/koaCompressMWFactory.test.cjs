// Import necessary modules
const assert = require('assert');
const path = require('path');
const { koaCompressMWFactory } = require('/UT/dataset/mindjs/packages/platform-koa/src/middleware/index.js');

// Mock the compress function since the actual implementation is not provided
const compress = (config) => {
  if (typeof config !== 'object') {
    throw new TypeError('Expected an object for configuration');
  }
  return config;
};

// Replace the actual compress function with the mock
koaCompressMWFactory.__set__('compress', compress);

describe('koaCompressMWFactory', function () {
  it('should return the default configuration when no config is provided', function () {
    const result = koaCompressMWFactory();
    assert.deepStrictEqual(result, {}, 'Expected default configuration to be an empty object');
  });

  it('should return the provided configuration object', function () {
    const config = { threshold: 1024 };
    const result = koaCompressMWFactory(config);
    assert.deepStrictEqual(result, config, 'Expected the returned configuration to match the input');
  });

  it('should throw a TypeError if a non-object configuration is provided', function () {
    assert.throws(() => koaCompressMWFactory(null), {
      name: 'TypeError',
      message: 'Expected an object for configuration'
    }, 'Expected a TypeError for null input');

    assert.throws(() => koaCompressMWFactory('string'), {
      name: 'TypeError',
      message: 'Expected an object for configuration'
    }, 'Expected a TypeError for string input');

    assert.throws(() => koaCompressMWFactory(100), {
      name: 'TypeError',
      message: 'Expected an object for configuration'
    }, 'Expected a TypeError for numeric input');

    assert.throws(() => koaCompressMWFactory(undefined), {
      name: 'TypeError',
      message: 'Expected an object for configuration'
    }, 'Expected a TypeError for undefined input');
  });

  it('should handle large configuration objects', function () {
    const largeConfig = { data: 'x'.repeat(1000000) }; // 1MB string as a config value
    const result = koaCompressMWFactory(largeConfig);
    assert.strictEqual(result.data.length, 1000000, 'Expected the returned configuration to handle large data');
  });

  it('should not modify the input configuration object', function () {
    const config = { threshold: 1024 };
    const originalConfig = { ...config };
    koaCompressMWFactory(config);
    assert.deepStrictEqual(config, originalConfig, 'Expected the input configuration to remain unchanged');
  });
});