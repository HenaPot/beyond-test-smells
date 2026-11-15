// File: /UT/dataset/bluebird/test/util.test.js
const assert = require('assert');
const path = require('path');

// Import the function to test
const { classString } = require(path.resolve('/UT/dataset/bluebird/src/util.js'));

describe('classString', function() {

    it('should return [object Object] for plain objects', function() {
        assert.strictEqual(classString({}), '[object Object]');
    });

    it('should return [object Array] for arrays', function() {
        assert.strictEqual(classString([]), '[object Array]');
    });

    it('should return [object Function] for functions', function() {
        assert.strictEqual(classString(function() {}), '[object Function]');
    });

    it('should return [object Null] for null', function() {
        assert.strictEqual(classString(null), '[object Null]');
    });

    it('should return [object Undefined] for undefined', function() {
        assert.strictEqual(classString(undefined), '[object Undefined]');
    });

    it('should return [object Number] for numbers', function() {
        assert.strictEqual(classString(42), '[object Number]');
        assert.strictEqual(classString(NaN), '[object Number]');
        assert.strictEqual(classString(Infinity), '[object Number]');
    });

    it('should return [object String] for strings', function() {
        assert.strictEqual(classString('string'), '[object String]');
    });

    it('should return [object Boolean] for booleans', function() {
        assert.strictEqual(classString(true), '[object Boolean]');
        assert.strictEqual(classString(false), '[object Boolean]');
    });

    it('should return [object Date] for Date objects', function() {
        assert.strictEqual(classString(new Date()), '[object Date]');
    });

    it('should return [object RegExp] for regular expressions', function() {
        assert.strictEqual(classString(/abc/), '[object RegExp]');
    });

    it('should return [object Error] for Error objects', function() {
        assert.strictEqual(classString(new Error()), '[object Error]');
    });

    it('should handle objects created with Object.create(null)', function() {
        const nullProtoObj = Object.create(null);
        assert.strictEqual(classString(nullProtoObj), '[object Object]');
    });

    it('should work for custom objects', function() {
        function CustomType() {}
        const customObj = new CustomType();
        assert.strictEqual(classString(customObj), '[object Object]');
    });

    // Edge cases
    it('should handle Symbol type correctly', function() {
        assert.strictEqual(classString(Symbol('sym')), '[object Symbol]');
    });

    it('should handle BigInt type correctly', function() {
        assert.strictEqual(classString(BigInt(123)), '[object BigInt]');
    });

    // Security Vulnerability Testing
    it('should not throw on large data structures', function() {
        const largeArray = new Array(1e6).fill(0);
        assert.doesNotThrow(() => classString(largeArray));
    });

    it('should not fail on recursive structures', function() {
        const objWithCycle = {};
        objWithCycle.self = objWithCycle;
        assert.doesNotThrow(() => classString(objWithCycle));
    });

    it('should handle excessively large numbers', function() {
        assert.strictEqual(classString(Number.MAX_SAFE_INTEGER + 1), '[object Number]');
    });

    it('should not be susceptible to ReDoS attacks', function() {
        const complexRegex = /a*b/;
        const complexString = 'a'.repeat(1e6) + 'b';
        assert.doesNotThrow(() => classString(complexRegex.test(complexString)));
    });
});