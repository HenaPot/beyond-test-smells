// Import the necessary modules
const assert = require('assert');
const es5 = require('/UT/dataset/bluebird/src/es5'); // Assuming es5 is in the same directory structure

// The function to be tested
const isArrayUtil = require('/UT/dataset/bluebird/src/util');

// Mocking ES5 module to isolate the function under test
const originalIsArray = es5.isArray;

// Test Suite
describe('isArrayUtil', function() {

    // Restore the original es5.isArray after each test
    afterEach(function() {
        es5.isArray = originalIsArray;
    });

    // Test: Valid array input
    it('should return the same array when a valid array is passed', function() {
        const inputArray = [1, 2, 3];
        assert.strictEqual(isArrayUtil(inputArray), inputArray);
    });

    // Test: Null input
    it('should return null when null is passed', function() {
        assert.strictEqual(isArrayUtil(null), null);
    });

    // Test: Undefined input
    it('should return null when undefined is passed', function() {
        assert.strictEqual(isArrayUtil(undefined), null);
    });

    // Test: Non-array object input
    it('should return null when a non-array object is passed', function() {
        assert.strictEqual(isArrayUtil({ key: 'value' }), null);
    });

    // Test: String input
    it('should return null when a string is passed', function() {
        assert.strictEqual(isArrayUtil('string'), null);
    });

    // Test: Number input
    it('should return null when a number is passed', function() {
        assert.strictEqual(isArrayUtil(123), null);
    });

    // Test: Boolean input
    it('should return null when a boolean is passed', function() {
        assert.strictEqual(isArrayUtil(true), null);
    });

    // Test: Array-like object
    it('should return null when an array-like object is passed', function() {
        const arrayLike = { length: 3, 0: 'a', 1: 'b', 2: 'c' };
        assert.strictEqual(isArrayUtil(arrayLike), null);
    });

    // Test: Empty array
    it('should return the same empty array when an empty array is passed', function() {
        const emptyArray = [];
        assert.strictEqual(isArrayUtil(emptyArray), emptyArray);
    });

    // Test: Mocking isArray to simulate failure
    it('should return null if es5.isArray returns false', function() {
        es5.isArray = function() { return false; };
        assert.strictEqual(isArrayUtil([1, 2, 3]), null);
    });

    // Test: Boundary Condition - Large array
    it('should return the same array when a large array is passed', function() {
        const largeArray = new Array(1e6).fill(0);
        assert.strictEqual(isArrayUtil(largeArray), largeArray);
    });
});