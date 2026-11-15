// Importing necessary modules
const assert = require('assert');
const { containsDifferentProperty } = require('/UT/dataset/eslint/lib/shared/option-utils');

describe('containsDifferentProperty', function() {
    // Equality checks
    it('should return false for identical primitives', function() {
        assert.strictEqual(containsDifferentProperty(5, 5), false);
        assert.strictEqual(containsDifferentProperty('test', 'test'), false);
        assert.strictEqual(containsDifferentProperty(true, true), false);
        assert.strictEqual(containsDifferentProperty(null, null), false);
        assert.strictEqual(containsDifferentProperty(undefined, undefined), false);
    });

    // Different types
    it('should return true for different types', function() {
        assert.strictEqual(containsDifferentProperty(5, '5'), true);
        assert.strictEqual(containsDifferentProperty('test', 5), true);
        assert.strictEqual(containsDifferentProperty(true, 1), true);
        assert.strictEqual(containsDifferentProperty(null, undefined), true);
        assert.strictEqual(containsDifferentProperty([], {}), true);
    });

    // Arrays
    it('should return true for arrays of different lengths', function() {
        assert.strictEqual(containsDifferentProperty([1, 2], [1, 2, 3]), true);
    });

    it('should return true for arrays with different elements', function() {
        assert.strictEqual(containsDifferentProperty([1, 2, 3], [1, 2, 4]), true);
    });

    it('should return false for identical arrays', function() {
        assert.strictEqual(containsDifferentProperty([1, 2, 3], [1, 2, 3]), false);
    });

    // Objects
    it('should return true for objects with different keys', function() {
        assert.strictEqual(containsDifferentProperty({ a: 1 }, { b: 1 }), true);
    });

    it('should return true for objects with different values', function() {
        assert.strictEqual(containsDifferentProperty({ a: 1 }, { a: 2 }), true);
    });

    it('should return false for identical objects', function() {
        assert.strictEqual(containsDifferentProperty({ a: 1, b: 2 }, { a: 1, b: 2 }), false);
    });

    // Nested objects and arrays
    it('should return true for nested differences', function() {
        assert.strictEqual(containsDifferentProperty({ a: [1, 2, 3] }, { a: [1, 2, 4] }), true);
        assert.strictEqual(containsDifferentProperty([{ a: 1 }], [{ a: 2 }]), true);
    });

    it('should return false for identical nested structures', function() {
        assert.strictEqual(containsDifferentProperty([{ a: 1, b: [2, 3] }], [{ a: 1, b: [2, 3] }]), false);
    });

    // Edge cases
    it('should handle null and undefined', function() {
        assert.strictEqual(containsDifferentProperty(null, {}), true);
        assert.strictEqual(containsDifferentProperty({}, null), true);
        assert.strictEqual(containsDifferentProperty(undefined, {}), true);
        assert.strictEqual(containsDifferentProperty({}, undefined), true);
    });

    it('should handle NaN', function() {
        assert.strictEqual(containsDifferentProperty(NaN, NaN), true);
        assert.strictEqual(containsDifferentProperty(NaN, 0), true);
    });

    // Empty structures
    it('should handle empty arrays and objects', function() {
        assert.strictEqual(containsDifferentProperty([], []), false);
        assert.strictEqual(containsDifferentProperty({}, {}), false);
        assert.strictEqual(containsDifferentProperty([], {}), true);
        assert.strictEqual(containsDifferentProperty({}, []), true);
    });
});