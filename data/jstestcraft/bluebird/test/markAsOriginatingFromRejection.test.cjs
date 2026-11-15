// Import required modules
const assert = require('assert');
const path = require('path');

// Import the function from the specified project path
const { markAsOriginatingFromRejection } = require('/UT/dataset/bluebird/src/util.js');

// Mock function for notEnumerableProp
function notEnumerableProp(obj, key, value) {
    Object.defineProperty(obj, key, {
        value: value,
        enumerable: false,
        configurable: true,
        writable: true
    });
}

// Mock constants
const OPERATIONAL_ERROR_KEY = 'isOperational';

// Setup the global environment for testing
global.notEnumerableProp = notEnumerableProp;
global.OPERATIONAL_ERROR_KEY = OPERATIONAL_ERROR_KEY;

describe('markAsOriginatingFromRejection', function() {
    it('should set the operational error key as non-enumerable property', function() {
        const error = new Error('test error');
        markAsOriginatingFromRejection(error);
        assert.strictEqual(error[OPERATIONAL_ERROR_KEY], true);
        assert.strictEqual(Object.keys(error).includes(OPERATIONAL_ERROR_KEY), false); // Ensure property is non-enumerable
    });

    it('should not throw if notEnumerableProp fails', function() {
        // Temporarily redefine notEnumerableProp to throw an error
        const originalNotEnumerableProp = global.notEnumerableProp;
        global.notEnumerableProp = () => { throw new Error('Mock error'); };

        const error = new Error('test error');
        assert.doesNotThrow(() => {
            markAsOriginatingFromRejection(error);
        });

        // Restore the original function
        global.notEnumerableProp = originalNotEnumerableProp;
    });

    it('should handle non-object inputs gracefully', function() {
        assert.doesNotThrow(() => {
            markAsOriginatingFromRejection(null);
            markAsOriginatingFromRejection(undefined);
            markAsOriginatingFromRejection(NaN);
            markAsOriginatingFromRejection(123);
            markAsOriginatingFromRejection("string");
            markAsOriginatingFromRejection(true);
        });
    });

    it('should handle errors with pre-existing properties', function() {
        const error = new Error('test error');
        error[OPERATIONAL_ERROR_KEY] = false;  // Pre-set the property
        markAsOriginatingFromRejection(error);
        assert.strictEqual(error[OPERATIONAL_ERROR_KEY], true); // Should overwrite with true
    });

    it('should not affect other error properties', function() {
        const error = new Error('test error');
        error.customProperty = 'customValue';
        markAsOriginatingFromRejection(error);
        assert.strictEqual(error.customProperty, 'customValue');
    });
});