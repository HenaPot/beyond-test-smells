// Import the required modules
const assert = require('assert');
const path = require('path');

// Absolute path to the module
const clone = require('/UT/dataset/node-graceful-fs/clone.js');

describe('clone', function () {
  // Test for primitive values and non-object types
  it('should return primitive types as is', function () {
    assert.strictEqual(clone(null), null);
    assert.strictEqual(clone(undefined), undefined);
    assert.strictEqual(clone(42), 42);
    assert.strictEqual(clone('string'), 'string');
    assert.strictEqual(clone(true), true);
    assert.strictEqual(clone(false), false);
  });

  // Test for objects without a prototype
  it('should clone an object without a prototype', function () {
    const obj = Object.create(null, {
      key: { value: 'value', writable: true, configurable: true, enumerable: true }
    });
    const result = clone(obj);
    assert.deepStrictEqual(result, obj);
    assert.strictEqual(Object.getPrototypeOf(result), null);
  });

  // Test for objects with a custom prototype
  it('should clone an object with a custom prototype', function () {
    const proto = { protoProp: 'proto' };
    const obj = Object.create(proto, {
      key: { value: 'value', writable: true, configurable: true, enumerable: true }
    });
    const result = clone(obj);
    assert.deepStrictEqual(result, obj);
    assert.strictEqual(Object.getPrototypeOf(result), proto);
  });

  // Test for edge case with nested objects
  it('should clone nested objects', function () {
    const obj = { nested: { key: 'value' } };
    const result = clone(obj);
    assert.deepStrictEqual(result, obj);
    assert.notStrictEqual(result.nested, obj.nested); // Ensure deep copy
  });

  // Test for edge case with arrays
  it('should return the same array object', function () {
    const arr = [1, 2, 3];
    assert.strictEqual(clone(arr), arr);
  });

  // Test for cloning objects with getters and setters
  it('should clone objects with getters and setters', function () {
    const obj = {
      get value() {
        return 42;
      },
      set value(val) {
        this.internalValue = val;
      }
    };
    const result = clone(obj);
    assert.strictEqual(Object.getOwnPropertyDescriptor(result, 'value').get, Object.getOwnPropertyDescriptor(obj, 'value').get);
    assert.strictEqual(Object.getOwnPropertyDescriptor(result, 'value').set, Object.getOwnPropertyDescriptor(obj, 'value').set);
  });

  // Test for objects with non-enumerable properties
  it('should clone objects with non-enumerable properties', function () {
    const obj = {};
    Object.defineProperty(obj, 'hidden', {
      value: 'secret',
      enumerable: false,
      configurable: true,
      writable: true
    });
    const result = clone(obj);
    assert.strictEqual(Object.getOwnPropertyNames(result).includes('hidden'), true);
    assert.strictEqual(result.hidden, 'secret');
  });

  // Test for circular references
  it('should not try to clone circular references', function () {
    const obj = {};
    obj.self = obj;
    const result = clone(obj);
    assert.strictEqual(result.self, result);
  });

  // Test for potential prototype pollution
  it('should not allow prototype pollution', function () {
    const payload = JSON.parse('{"__proto__": {"polluted": "pollutedValue"}}');
    const result = clone(payload);
    assert.strictEqual(result.polluted, undefined);
    assert.strictEqual({}.polluted, undefined);
  });
});