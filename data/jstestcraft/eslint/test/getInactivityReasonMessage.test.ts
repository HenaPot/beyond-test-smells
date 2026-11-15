// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to test
const { getInactivityReasonMessage } = require('/UT/dataset/eslint/lib/shared/flags.js');

describe('getInactivityReasonMessage', function () {
    it('should return message for abandoned feature if replacedBy is undefined', function () {
        const result = getInactivityReasonMessage({ replacedBy: undefined });
        assert.strictEqual(result, "This feature has been abandoned.");
    });

    it('should return renamed message when replacedBy is a string', function () {
        const result = getInactivityReasonMessage({ replacedBy: 'newFlag' });
        assert.strictEqual(result, "This flag has been renamed 'newFlag' to reflect its stabilization. Please use 'newFlag' instead.");
    });

    it('should return default enabled message if replacedBy is null', function () {
        const result = getInactivityReasonMessage({ replacedBy: null });
        assert.strictEqual(result, "This feature is now enabled by default.");
    });

    it('should return default enabled message if replacedBy is a number', function () {
        const result = getInactivityReasonMessage({ replacedBy: 123 });
        assert.strictEqual(result, "This feature is now enabled by default.");
    });

    it('should return default enabled message if replacedBy is an object', function () {
        const result = getInactivityReasonMessage({ replacedBy: {} });
        assert.strictEqual(result, "This feature is now enabled by default.");
    });

    it('should return default enabled message if replacedBy is an array', function () {
        const result = getInactivityReasonMessage({ replacedBy: [] });
        assert.strictEqual(result, "This feature is now enabled by default.");
    });

    it('should return default enabled message if replacedBy is a boolean', function () {
        const result = getInactivityReasonMessage({ replacedBy: true });
        assert.strictEqual(result, "This feature is now enabled by default.");
    });

    it('should return default enabled message if replacedBy is NaN', function () {
        const result = getInactivityReasonMessage({ replacedBy: NaN });
        assert.strictEqual(result, "This feature is now enabled by default.");
    });

    it('should return default enabled message if replacedBy is a function', function () {
        const result = getInactivityReasonMessage({ replacedBy: () => {} });
        assert.strictEqual(result, "This feature is now enabled by default.");
    });

    it('should return default enabled message if replacedBy is Infinity', function () {
        const result = getInactivityReasonMessage({ replacedBy: Infinity });
        assert.strictEqual(result, "This feature is now enabled by default.");
    });

    it('should return default enabled message if replacedBy is -Infinity', function () {
        const result = getInactivityReasonMessage({ replacedBy: -Infinity });
        assert.strictEqual(result, "This feature is now enabled by default.");
    });
});