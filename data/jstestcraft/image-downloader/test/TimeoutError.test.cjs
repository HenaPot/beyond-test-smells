// Import required modules
const assert = require('assert');
const path = require('path');

// Absolute path for the TimeoutError module
const TimeoutErrorPath = path.resolve('/UT/dataset/image-downloader/lib/TimeoutError.js');
const { TimeoutError } = require(TimeoutErrorPath);

// Begin Mocha tests
describe('TimeoutError Class', function() {

    // Test if TimeoutError can be instantiated
    it('should be instantiable without arguments', function() {
        const error = new TimeoutError();
        assert(error instanceof TimeoutError, 'Not an instance of TimeoutError');
    });

    // Test if TimeoutError has the correct name property
    it('should have the correct name property', function() {
        const error = new TimeoutError();
        assert.strictEqual(error.name, 'TimeoutError', 'TimeoutError name is incorrect');
    });

    // Test if TimeoutError has a default error message
    it('should have a default message if none is provided', function() {
        const error = new TimeoutError();
        assert.strictEqual(error.message, '', 'Default message is not an empty string');
    });

    // Test if TimeoutError accepts a custom error message
    it('should accept a custom error message', function() {
        const customMessage = 'Custom error message';
        const error = new TimeoutError(customMessage);
        assert.strictEqual(error.message, customMessage, 'Custom message is not set correctly');
    });

    // Test if TimeoutError can be thrown and caught
    it('should be throwable and catchable', function() {
        const customMessage = 'Catch this error';
        try {
            throw new TimeoutError(customMessage);
        } catch (error) {
            assert(error instanceof TimeoutError, 'Caught error is not an instance of TimeoutError');
            assert.strictEqual(error.message, customMessage, 'Caught error message is incorrect');
        }
    });

    // Test for an edge case: constructor called as a regular function
    it('should not work as a regular function (without new keyword)', function() {
        assert.throws(() => {
            TimeoutError();
        }, {
            name: 'TypeError'
        }, 'Calling TimeoutError as a function did not throw TypeError');
    });

    // Additional test for prototype chain integrity
    it('should maintain prototype chain', function() {
        const error = new TimeoutError();
        assert.strictEqual(Object.getPrototypeOf(error), TimeoutError.prototype, 'Prototype chain is incorrect');
    });
    
    // Test handling large messages
    it('should handle large messages without error', function() {
        const largeMessage = 'A'.repeat(1e6); // 1 million characters
        const error = new TimeoutError(largeMessage);
        assert.strictEqual(error.message, largeMessage, 'Large message is not set correctly');
    });

});