const assert = require('assert');
const path = require('path');

// Import the module function
const { monkeyPatch } = require('/UT/dataset/plural/index.js');

// Helper function to reset the String prototype for testing
function resetStringPrototype() {
    if (String.prototype.plural) {
        delete String.prototype.plural;
    }
}

describe('monkeyPatch', function () {

    beforeEach(function () {
        resetStringPrototype();
    });

    afterEach(function () {
        resetStringPrototype();
    });

    it('should add plural function to String prototype if not defined', function () {
        assert.strictEqual(typeof String.prototype.plural, 'undefined');
        monkeyPatch();
        assert.strictEqual(typeof String.prototype.plural, 'function');
    });

    it('should throw an error if plural function is already defined on String prototype', function () {
        String.prototype.plural = function () {};
        assert.throws(() => {
            monkeyPatch();
        }, {
            name: 'Error',
            message: 'Unable to add plural function to String object'
        });
    });

    it('should not throw an error and have correct plural function added', function () {
        monkeyPatch();
        assert.strictEqual(String.prototype.hasOwnProperty('plural'), true);
        // Check if the plural function is callable and returns a string when called
        assert.strictEqual(typeof ''.plural, 'function');
        assert.strictEqual(typeof ''.plural(1), 'string');
    });

    it('should correctly handle removing and re-adding the plural function', function () {
        monkeyPatch();
        assert.strictEqual(typeof String.prototype.plural, 'function');
        
        // Remove and re-add to ensure consistent behavior
        delete String.prototype.plural;
        assert.strictEqual(typeof String.prototype.plural, 'undefined');
        assert.doesNotThrow(() => {
            monkeyPatch();
        });
        assert.strictEqual(typeof String.prototype.plural, 'function');
    });

    it('should not be affected by other methods on String prototype', function () {
        String.prototype.someOtherMethod = function () { return 'test'; };
        monkeyPatch();
        assert.strictEqual(typeof String.prototype.someOtherMethod, 'function');
        assert.strictEqual(''.someOtherMethod(), 'test');
    });
});