// Import the Mocha testing framework and Node.js's built-in assert module
const assert = require('assert');

// Import the function to be tested
const { toFastProperties } = require('/UT/dataset/bluebird/src/util.js');

// Mock/assertion helper for testing FastObject and ASSERT
function FastObject(obj) {
    // Simulated behavior for testing purposes
    obj.__fast__ = true;
}

function ASSERT(command, expected, obj) {
    if (command === "%HasFastProperties") {
        if (obj.__fast__ !== expected) {
            throw new Error(`ASSERT: Expected ${expected} but got ${obj.__fast__}`);
        }
    }
}

// Test Suite for toFastProperties function
describe('toFastProperties', function() {

    // Test that function returns the same object reference
    it('should return the same object reference', function() {
        const obj = { a: 1 };
        const result = toFastProperties(obj);
        assert.strictEqual(result, obj);
    });

    // Test that function correctly sets "fast" properties
    it('should set fast properties on the object', function() {
        const obj = {};
        toFastProperties(obj);
        assert.strictEqual(obj.__fast__, true);
    });

    // Test handling of an object with existing properties
    it('should handle objects with existing properties', function() {
        const obj = { a: 1, b: 2 };
        toFastProperties(obj);
        assert.strictEqual(obj.__fast__, true);
    });

    // Test edge case with empty object
    it('should handle an empty object', function() {
        const obj = {};
        toFastProperties(obj);
        assert.strictEqual(obj.__fast__, true);
    });

    // Test edge case with null input
    it('should throw an error if null is passed as input', function() {
        assert.throws(() => {
            toFastProperties(null);
        }, /Cannot convert undefined or null to object/);
    });

    // Test edge case with undefined input
    it('should throw an error if undefined is passed as input', function() {
        assert.throws(() => {
            toFastProperties(undefined);
        }, /Cannot convert undefined or null to object/);
    });

    // Test input with non-object type
    it('should throw an error if non-object is passed as input', function() {
        assert.throws(() => {
            toFastProperties(123);
        }, /Cannot convert undefined or null to object/);
    });

    // Test with an object with already fast properties
    it('should handle objects that already have fast properties', function() {
        const obj = {};
        toFastProperties(obj); // make obj fast
        const result = toFastProperties(obj); // should not change
        assert.strictEqual(result, obj);
    });

    // Test with a very large object
    it('should handle a very large object', function() {
        const obj = {};
        for (let i = 0; i < 1000000; i++) {
            obj[i] = i;
        }
        toFastProperties(obj);
        assert.strictEqual(obj.__fast__, true);
    });

    // Test with a function object
    it('should handle function objects', function() {
        const fn = function() {};
        toFastProperties(fn);
        assert.strictEqual(fn.__fast__, true);
    });

});