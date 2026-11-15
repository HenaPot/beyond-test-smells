const assert = require('assert');
const { unmonkeyPatch } = require('/UT/dataset/plural/index.js');

describe('String.prototype.plural unmonkeyPatch Tests', function() {
    describe('Basic Functionality', function() {
        it('should remove the plural method from String.prototype', function() {
            // Setup: Add the method to String.prototype
            String.prototype.plural = function() { return this + 's'; };

            // Verify the method is present before unmonkeyPatch
            assert.strictEqual('test'.plural(), 'tests');

            // Execute the unmonkeyPatch function
            unmonkeyPatch();

            // Verify the method is removed
            assert.strictEqual(String.prototype.plural, null);
        });
    });

    describe('Edge Cases', function() {
        it('should handle unmonkeyPatch when String.prototype.plural is already null', function() {
            // Setup: Ensure String.prototype.plural is null
            String.prototype.plural = null;

            // Execute the unmonkeyPatch function
            unmonkeyPatch();

            // Verify the method is still null and no error is thrown
            assert.strictEqual(String.prototype.plural, null);
        });
    });

    describe('Error Scenarios', function() {
        it('should not throw an error when executed multiple times', function() {
            // Execute the unmonkeyPatch function twice
            assert.doesNotThrow(() => {
                unmonkeyPatch();
                unmonkeyPatch();
            });

            // Verify the method is null
            assert.strictEqual(String.prototype.plural, null);
        });
    });

    describe('Security and Robustness', function() {
        it('should be resilient against tampering with String.prototype', function() {
            // Setup: Manually delete the function instead
            delete String.prototype.plural;

            // Execute the unmonkeyPatch function
            unmonkeyPatch();

            // Verify the method is null
            assert.strictEqual(String.prototype.plural, null);
        });
    });
});