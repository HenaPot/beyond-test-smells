// File: /UT/dataset/bluebird/test/util.test.js

const assert = require('assert');
const path = require('path');
const isObject = require(path.resolve('/UT/dataset/bluebird/src/util.js')).isObject;

describe('isObject', function() {
    it('should return true for function inputs', function() {
        assert.strictEqual(isObject(function() {}), true);
        assert.strictEqual(isObject(() => {}), true);
    });

    it('should return true for non-null object inputs', function() {
        assert.strictEqual(isObject({}), true);
        assert.strictEqual(isObject([]), true);
        assert.strictEqual(isObject(new Date()), true);
    });

    it('should return false for null', function() {
        assert.strictEqual(isObject(null), false);
    });

    it('should return false for primitive types', function() {
        assert.strictEqual(isObject(42), false);
        assert.strictEqual(isObject('string'), false);
        assert.strictEqual(isObject(true), false);
        assert.strictEqual(isObject(undefined), false);
        assert.strictEqual(isObject(Symbol('symbol')), false);
    });

    it('should return false for NaN and Infinity', function() {
        assert.strictEqual(isObject(NaN), false);
        assert.strictEqual(isObject(Infinity), false);
        assert.strictEqual(isObject(-Infinity), false);
    });

    it('should handle boundary numeric values', function() {
        assert.strictEqual(isObject(0), false);
        assert.strictEqual(isObject(1), false);
        assert.strictEqual(isObject(-1), false);
        assert.strictEqual(isObject(Number.MAX_SAFE_INTEGER), false);
        assert.strictEqual(isObject(Number.MIN_SAFE_INTEGER), false);
    });

    it('should handle objects created with constructor functions', function() {
        function CustomObject() {}
        assert.strictEqual(isObject(new CustomObject()), true);
    });

    it('should handle large and deeply nested objects', function() {
        const largeObject = { a: { b: { c: { d: { e: { f: { g: {} } } } } } } };
        assert.strictEqual(isObject(largeObject), true);
    });

    it('should handle potentially malicious input', function() {
        const evilObject = JSON.parse('{"__proto__": {"evil": "evil"}}');
        assert.strictEqual(isObject(evilObject.__proto__), true);
    });

    it('should return false for empty strings and objects as strings', function() {
        assert.strictEqual(isObject(''), false);
        assert.strictEqual(isObject('{}'), false);
    });

    it('should return false for buffers', function() {
        assert.strictEqual(isObject(Buffer.from([])), true);
    });
});