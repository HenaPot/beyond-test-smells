const assert = require('assert');
const { describe, it } = require('mocha');

// Assuming these functions are defined within util.js:
// function isPrimitive(value) { /* checks if the value is a primitive type */ }
// function safeToString(value) { /* safely converts the value to a string */ }
// These implementations will depend on your actual code in util.js.

const maybeWrapAsError = require('/UT/dataset/bluebird/src/util.js').maybeWrapAsError;
// You may need to import `isPrimitive` and `safeToString` as well if they are exported.

describe('maybeWrapAsError', function() {
    it('should return the original value if it is not primitive', function() {
        const nonPrimitive = {};
        const result = maybeWrapAsError(nonPrimitive);
        assert.strictEqual(result, nonPrimitive);
    });

    it('should return an Error object if the input is a string', function() {
        const str = "test string";
        const result = maybeWrapAsError(str);
        assert.strictEqual(result instanceof Error, true);
        assert.strictEqual(result.message, str);
    });

    it('should return an Error object if the input is a number', function() {
        const num = 12345;
        const result = maybeWrapAsError(num);
        assert.strictEqual(result instanceof Error, true);
        assert.strictEqual(result.message, num.toString());
    });

    it('should return an Error object if the input is a boolean', function() {
        const bool = false;
        const result = maybeWrapAsError(bool);
        assert.strictEqual(result instanceof Error, true);
        assert.strictEqual(result.message, bool.toString());
    });

    it('should return an Error object if the input is null', function() {
        const result = maybeWrapAsError(null);
        assert.strictEqual(result instanceof Error, true);
        assert.strictEqual(result.message, 'null');
    });

    it('should return an Error object if the input is undefined', function() {
        const result = maybeWrapAsError(undefined);
        assert.strictEqual(result instanceof Error, true);
        assert.strictEqual(result.message, 'undefined');
    });

    it('should return an Error object if the input is NaN', function() {
        const result = maybeWrapAsError(NaN);
        assert.strictEqual(result instanceof Error, true);
        assert.strictEqual(result.message, 'NaN');
    });

    it('should return an Error object if the input is a symbol', function() {
        const symbol = Symbol('sym');
        const result = maybeWrapAsError(symbol);
        assert.strictEqual(result instanceof Error, true);
        assert.strictEqual(result.message, symbol.toString());
    });

    it('should return an Error object if the input is a bigint', function() {
        const bigint = BigInt(9007199254740991);
        const result = maybeWrapAsError(bigint);
        assert.strictEqual(result instanceof Error, true);
        assert.strictEqual(result.message, bigint.toString());
    });
});