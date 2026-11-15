const assert = require('assert');
const { isError } = require('/UT/dataset/bluebird/src/util.js');

describe('isError', function() {
    it('should return true for an instance of Error', function() {
        const errorInstance = new Error('Test error');
        assert.strictEqual(isError(errorInstance), true);
    });

    it('should return true for an object with error-like properties', function() {
        const errorLikeObject = { message: 'Test message', name: 'Error' };
        assert.strictEqual(isError(errorLikeObject), true);
    });

    it('should return false for an object with missing "message" property', function() {
        const invalidError = { name: 'Error' };
        assert.strictEqual(isError(invalidError), false);
    });

    it('should return false for an object with missing "name" property', function() {
        const invalidError = { message: 'Test message' };
        assert.strictEqual(isError(invalidError), false);
    });

    it('should return false for a non-object input (string)', function() {
        assert.strictEqual(isError('string'), false);
    });

    it('should return false for a non-object input (number)', function() {
        assert.strictEqual(isError(123), false);
    });

    it('should return false for a non-object input (null)', function() {
        assert.strictEqual(isError(null), false);
    });

    it('should return false for a non-object input (undefined)', function() {
        assert.strictEqual(isError(undefined), false);
    });

    it('should return false for an object without string "message" property', function() {
        const invalidError = { message: 123, name: 'Error' };
        assert.strictEqual(isError(invalidError), false);
    });

    it('should return false for an object without string "name" property', function() {
        const invalidError = { message: 'Test message', name: 123 };
        assert.strictEqual(isError(invalidError), false);
    });

    it('should handle edge case with empty object', function() {
        assert.strictEqual(isError({}), false);
    });

    it('should handle edge case with nested error-like object', function() {
        const nestedError = { message: 'Test message', name: 'Error', details: { message: 'Nested message', name: 'NestedError' } };
        assert.strictEqual(isError(nestedError), true);
    });

    it('should return false for a function', function() {
        function testFunction() {}
        assert.strictEqual(isError(testFunction), false);
    });

    it('should handle edge case with array containing error-like object', function() {
        const array = [{ message: 'Test message', name: 'Error' }];
        assert.strictEqual(isError(array), false);
    });

    it('should handle boundary case with a very large object', function() {
        const largeObject = { message: 'Test message', name: 'Error' };
        for (let i = 0; i < 10000; i++) {
            largeObject[`prop${i}`] = `value${i}`;
        }
        assert.strictEqual(isError(largeObject), true);
    });
});