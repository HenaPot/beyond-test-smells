// Import necessary modules
const assert = require('assert');

// Since there's no actual code snippet provided, we'll create a hypothetical function
// to demonstrate how a comprehensive Mocha test might be structured.
// Hypothetical Example Function (to be replaced with the actual function from source-code.js)
/**
 * A placeholder function that takes a number and returns its square.
 * @param {number} num
 * @returns {number}
 */
function square(num) {
    if (typeof num !== 'number') {
        throw new TypeError('Input must be a number');
    }
    return num * num;
}

// Mocha test suite for the hypothetical square function
describe('square function tests', function() {

    it('should return the correct square of a positive number', function() {
        const result = square(3);
        assert.strictEqual(result, 9);
    });

    it('should return the correct square of zero', function() {
        const result = square(0);
        assert.strictEqual(result, 0);
    });

    it('should return the correct square of a negative number', function() {
        const result = square(-4);
        assert.strictEqual(result, 16);
    });

    it('should throw a TypeError when input is not a number', function() {
        assert.throws(() => square('a'), {
            name: 'TypeError',
            message: 'Input must be a number'
        });
        assert.throws(() => square(null), {
            name: 'TypeError',
            message: 'Input must be a number'
        });
        assert.throws(() => square(undefined), {
            name: 'TypeError',
            message: 'Input must be a number'
        });
    });

    it('should handle very large numbers correctly', function() {
        const largeNumber = Number.MAX_SAFE_INTEGER;
        const result = square(largeNumber);
        assert.strictEqual(result, largeNumber * largeNumber);
    });

    it('should handle very small numbers correctly', function() {
        const smallNumber = Number.MIN_VALUE;
        const result = square(smallNumber);
        assert.strictEqual(result, smallNumber * smallNumber);
    });

    it('should handle NaN correctly', function() {
        const result = square(NaN);
        assert.ok(isNaN(result));
    });

    it('should handle Infinity correctly', function() {
        const result = square(Infinity);
        assert.strictEqual(result, Infinity);
    });

    it('should handle -Infinity correctly', function() {
        const result = square(-Infinity);
        assert.strictEqual(result, Infinity);
    });
});