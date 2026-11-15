const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { ok } = require(path.resolve('/UT/dataset/eslint/lib/shared/assert.js'));

describe('ok function tests', () => {

    it('should not throw an error when value is truthy', () => {
        assert.doesNotThrow(() => ok(true), Error);
        assert.doesNotThrow(() => ok(1), Error);
        assert.doesNotThrow(() => ok('non-empty string'), Error);
        assert.doesNotThrow(() => ok([]), Error);
        assert.doesNotThrow(() => ok({}), Error);
    });

    it('should throw an error with default message for falsy values', () => {
        assert.throws(() => ok(false), Error, 'Assertion failed.');
        assert.throws(() => ok(0), Error, 'Assertion failed.');
        assert.throws(() => ok(''), Error, 'Assertion failed.');
        assert.throws(() => ok(null), Error, 'Assertion failed.');
        assert.throws(() => ok(undefined), Error, 'Assertion failed.');
        assert.throws(() => ok(NaN), Error, 'Assertion failed.');
    });

    it('should throw an error with a custom message for falsy values', () => {
        const customMessage = 'Custom error message';
        assert.throws(() => ok(false, customMessage), Error, customMessage);
        assert.throws(() => ok(0, customMessage), Error, customMessage);
        assert.throws(() => ok('', customMessage), Error, customMessage);
        assert.throws(() => ok(null, customMessage), Error, customMessage);
        assert.throws(() => ok(undefined, customMessage), Error, customMessage);
        assert.throws(() => ok(NaN, customMessage), Error, customMessage);
    });

    it('should not throw error for edge truthy values', () => {
        assert.doesNotThrow(() => ok(Infinity), Error);
        assert.doesNotThrow(() => ok(-Infinity), Error);
        assert.doesNotThrow(() => ok([]), Error);
        assert.doesNotThrow(() => ok({}), Error);
    });

    it('should handle unexpected data types without throwing errors', () => {
        assert.doesNotThrow(() => ok(() => {}), Error);  // Function
        assert.doesNotThrow(() => ok(Symbol()), Error);  // Symbol
    });

    it('should handle large data inputs properly', () => {
        const largeArray = new Array(1e6).fill(true);
        assert.doesNotThrow(() => ok(largeArray), Error);
    });

    it('should handle objects with special properties', () => {
        const objWithToString = {
            toString: () => 'truthy'
        };
        assert.doesNotThrow(() => ok(objWithToString), Error);
    });

    it('test with falsy-like objects', () => {
        const falsyLikeObject = {
            valueOf: () => 0
        };
        assert.doesNotThrow(() => ok(falsyLikeObject), Error);
    });

});