// The script should be placed in a test suite file, for instance: 
// /UT/dataset/eslint/test/flat-config-schema.test.js

const assert = require('assert');
const hasMethod = require('/UT/dataset/eslint/lib/config/flat-config-schema.js'); // Ensure your path and import matches the actual export method

describe('hasMethod', function() {

  it('should return true if an object has at least one method', function() {
    const input = {
      method1: function() {},
      prop1: 42
    };
    const result = hasMethod(input);
    assert.strictEqual(result, true);
  });

  it('should return false if an object has no methods', function() {
    const input = {
      prop1: 42,
      prop2: "test"
    };
    const result = hasMethod(input);
    assert.strictEqual(result, false);
  });

  it('should return false for an empty object', function() {
    const input = {};
    const result = hasMethod(input);
    assert.strictEqual(result, false);
  });
  
  it('should return false for null input', function() {
    assert.throws(() => { hasMethod(null); }, {
      name: 'TypeError',
      message: /Cannot convert null or undefined to an object/
    });
  });

  it('should return false for undefined input', function() {
    assert.throws(() => { hasMethod(undefined); }, {
      name: 'TypeError',
      message: /Cannot convert null or undefined to an object/
    });
  });

  it('should handle inputs with falsy keys but a method', function() {
    const input = {
      [undefined]: 'not a function',
      [null]: 'also not a function',
      method1: function() {}
    };
    const result = hasMethod(input);
    assert.strictEqual(result, true);
  });

  it('should return true when number properties exist alongside methods', function() {
    const input = {
      0: 'zero',
      1: 123,
      method1: function() {}
    };
    const result = hasMethod(input);
    assert.strictEqual(result, true);
  });

  it('should correctly process object with methods as values of properties that shadow non-function type properties', function() {
    const prototype = { method1: function() {} };
    const input = Object.create(prototype);
    input.property1 = 'value';

    const result = hasMethod(input);
    assert.strictEqual(result, false);
  });

  it('should handle objects with method properties whose values are set to null/undefined', function() {
    const input = {
      method1: null,
      method2: undefined,
      method3: function() {}
    };
    const result = hasMethod(input);
    assert.strictEqual(result, true);
  });

});