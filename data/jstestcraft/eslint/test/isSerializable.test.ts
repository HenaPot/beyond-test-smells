// Import the necessary modules
const assert = require('assert');
const path = require('path');

// Import the `isSerializable` function from the specified file path
const { isSerializable } = require(path.join(__dirname, '../shared/serialization'));

// Mock dependency: `isSerializablePrimitiveOrPlainObject`
function isSerializablePrimitiveOrPlainObject(val) {
  // Simulate realistic behavior for primitive or plain object check
  const isPrimitive = (val) =>
    val === null || (typeof val !== 'object' && typeof val !== 'function');

  const isPlainObject = (val) =>
    Object.prototype.toString.call(val) === '[object Object]';

  return isPrimitive(val) || isPlainObject(val);
}

// Test Suite for `isSerializable`
describe('isSerializable', () => {
  it('should return true for primitive types and null', () => {
    assert.strictEqual(isSerializable(42), true);
    assert.strictEqual(isSerializable('test'), true);
    assert.strictEqual(isSerializable(true), true);
    assert.strictEqual(isSerializable(null), true);
    assert.strictEqual(isSerializable(undefined), false); // undefined is not serializable
  });

  it('should return true for plain objects without circular references', () => {
    const obj = { a: 1, b: 'string', c: { d: 2 } };
    assert.strictEqual(isSerializable(obj), true);
  });

  it('should return false for objects with circular references', () => {
    const obj = { a: 1 };
    obj.self = obj; // Circular reference
    assert.strictEqual(isSerializable(obj), false);
  });

  it('should return false for non-plain objects and functions', () => {
    assert.strictEqual(isSerializable(new Date()), false);
    assert.strictEqual(isSerializable(() => {}), false);
    assert.strictEqual(isSerializable(Promise.resolve()), false);
  });

  it('should return true for empty objects and arrays', () => {
    assert.strictEqual(isSerializable({}), true);
    assert.strictEqual(isSerializable([]), true);
  });

  it('should handle objects with nested references correctly', () => {
    const obj = { a: { b: { c: {} } } };
    obj.a.b.c.d = obj.a; // No circular reference on top-level
    assert.strictEqual(isSerializable(obj), true);
  });

  it('should return false for objects with deep circular references', () => {
    const obj = {};
    obj.a = { b: obj }; // Deep circular reference
    assert.strictEqual(isSerializable(obj), false);
  });

  it('should handle edge cases with empty strings and zero values', () => {
    assert.strictEqual(isSerializable(''), true);
    assert.strictEqual(isSerializable(0), true);
    assert.strictEqual(isSerializable(-0), true);
  });

  it('should return false for NaN and Infinity values', () => {
    assert.strictEqual(isSerializable(NaN), false);
    assert.strictEqual(isSerializable(Infinity), false);
    assert.strictEqual(isSerializable(-Infinity), false);
  });

  it('should handle large arrays and objects', () => {
    const largeArray = new Array(10000).fill(0);
    assert.strictEqual(isSerializable(largeArray), true);

    const largeObject = {};
    for (let i = 0; i < 10000; i++) {
      largeObject[i] = i;
    }
    assert.strictEqual(isSerializable(largeObject), true);
  });

  it('should return false for unserializable types mixed in objects', () => {
    const obj = { a: () => {}, b: 1 };
    assert.strictEqual(isSerializable(obj), false);
  });

  it('should verify correct error handling by checking no error is thrown for valid cases', () => {
    assert.doesNotThrow(() => isSerializable({ a: 1, b: 'string' }));
  });
});