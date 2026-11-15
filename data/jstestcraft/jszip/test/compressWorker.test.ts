const assert = require('assert');
const path = require('path');

// Assuming FlateWorker is exported from another module in the project
const { FlateWorker } = require('/UT/dataset/jszip/lib/flate.js');
const { compressWorker } = require('/UT/dataset/jszip/lib/flate.js');

describe('compressWorker', function() {
    
    // Mocking FlateWorker for testing purposes
    let originalFlateWorker;

    before(function() {
        // Save the original FlateWorker reference
        originalFlateWorker = FlateWorker;
    });

    after(function() {
        // Restore the original FlateWorker reference
        FlateWorker = originalFlateWorker;
    });

    it('should return a FlateWorker instance', function() {
        const compressionOptions = { level: 6 };
        const worker = compressWorker(compressionOptions);
        assert(worker instanceof FlateWorker);
    });

    it('should throw an error if FlateWorker is not a function', function() {
        FlateWorker = null; // Simulate the absence of FlateWorker
        assert.throws(() => compressWorker({}), {
            name: 'TypeError',
            message: 'FlateWorker is not a constructor'
        });
    });

    it('should pass the correct parameters to FlateWorker', function() {
        const mockOptions = { level: 9 };
        let receivedName, receivedOptions;

        // Mocking FlateWorker to capture inputs
        FlateWorker = function(name, options) {
            receivedName = name;
            receivedOptions = options;
        };

        compressWorker(mockOptions);

        assert.strictEqual(receivedName, 'Deflate');
        assert.deepStrictEqual(receivedOptions, mockOptions);
    });

    it('should handle undefined compressionOptions gracefully', function() {
        let receivedOptions;

        // Mocking FlateWorker to capture inputs
        FlateWorker = function(name, options) {
            receivedOptions = options;
        };

        compressWorker(undefined);

        assert.deepStrictEqual(receivedOptions, undefined);
    });

    it('should handle null compressionOptions gracefully', function() {
        let receivedOptions;

        // Mocking FlateWorker to capture inputs
        FlateWorker = function(name, options) {
            receivedOptions = options;
        };

        compressWorker(null);

        assert.strictEqual(receivedOptions, null);
    });

    it('should handle non-object compressionOptions gracefully', function() {
        let receivedOptions;

        // Mocking FlateWorker to capture inputs
        FlateWorker = function(name, options) {
            receivedOptions = options;
        };

        compressWorker("invalid");

        assert.strictEqual(receivedOptions, "invalid");
    });

    it('should handle large compressionOptions objects', function() {
        let receivedOptions;

        // Create a large options object
        const largeOptions = {};
        for (let i = 0; i < 10000; i++) {
            largeOptions[`key${i}`] = `value${i}`;
        }

        // Mocking FlateWorker to capture inputs
        FlateWorker = function(name, options) {
            receivedOptions = options;
        };

        compressWorker(largeOptions);

        assert.deepStrictEqual(receivedOptions, largeOptions);
    });
});