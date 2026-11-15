const assert = require('assert');
const path = require('path');
const { injectSync } = require('/UT/dataset/mindjs/packages/common/src/utils/inject.utils.js');

describe('injectSync', function () {

  let mockInjector;

  beforeEach(function () {
    // Mock injector with a get function
    mockInjector = {
      get: function (token, notFoundValue) {
        if (token === 'validToken') {
          return 'expectedValue';
        } else if (token === 'errorToken') {
          throw new Error('No provider for InjectionToken');
        }
        return notFoundValue;
      }
    };
  });

  it('should return undefined if injector is not provided', function () {
    const result = injectSync(null, 'validToken');
    assert.strictEqual(result, undefined);
  });

  it('should return undefined if token is not provided', function () {
    const result = injectSync(mockInjector, null);
    assert.strictEqual(result, undefined);
  });

  it('should return the value from the injector when a valid token is provided', function () {
    const result = injectSync(mockInjector, 'validToken');
    assert.strictEqual(result, 'expectedValue');
  });

  it('should return the notFoundValue if token is not found in the injector', function () {
    const result = injectSync(mockInjector, 'unknownToken', 'defaultValue');
    assert.strictEqual(result, 'defaultValue');
  });

  it('should handle errors gracefully when they contain "No provider for InjectionToken"', function () {
    const result = injectSync(mockInjector, 'errorToken', 'alternativeValue');
    assert.strictEqual(result, 'alternativeValue');
  });

  it('should throw an error for exceptions not related to "No provider for InjectionToken"', function () {
    const customErrorInjector = {
      get: function () {
        throw new Error('Different error message');
      }
    };
    assert.throws(() => injectSync(customErrorInjector, 'someToken'), /Different error message/);
  });

  it('should return undefined if neither injector nor token are provided', function () {
    const result = injectSync();
    assert.strictEqual(result, undefined);
  });

  it('should not throw if notFoundValue is not provided and token is not found', function () {
    const result = injectSync(mockInjector, 'unknownToken');
    assert.strictEqual(result, undefined);
  });

  it('should throw an error if injector is missing get method', function () {
    const invalidInjector = {};
    assert.throws(() => injectSync(invalidInjector, 'validToken'), /injector.get is not a function/);
  });

});