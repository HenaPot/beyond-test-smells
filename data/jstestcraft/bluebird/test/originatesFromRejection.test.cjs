// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { originatesFromRejection } = require('/UT/dataset/bluebird/src/util.js');

// Mock constants (these should match the actual implementation in util.js if they exist)
const BLUEBIRD_ERRORS = Symbol.for('bluebird.errors');
const OPERATIONAL_ERROR_KEY = Symbol.for('operationalError');

// Mock class for simulating errors with BLUEBIRD_ERRORS
class MockOperationalError extends Error {}
MockOperationalError.prototype[BLUEBIRD_ERRORS] = {OperationalError: true};

describe('originatesFromRejection', function() {

    it('should return false for null input', function() {
        assert.strictEqual(originatesFromRejection(null), false);
    });

    it('should return false for undefined input', function() {
        assert.strictEqual(originatesFromRejection(undefined), false);
    });

    it('should return false for non-error objects', function() {
        assert.strictEqual(originatesFromRejection({}), false);
        assert.strictEqual(originatesFromRejection({someKey: 'someValue'}), false);
    });

    it('should return false for standard Error objects', function() {
        const error = new Error('standard error');
        assert.strictEqual(originatesFromRejection(error), false);
    });

    it('should return true for an Error with BLUEBIRD_ERRORS OperationalError', function() {
        const error = new MockOperationalError('bluebird operational error');
        assert.strictEqual(originatesFromRejection(error), true);
    });

    it('should return true for objects with OPERATIONAL_ERROR_KEY set to true', function() {
        const error = {};
        error[OPERATIONAL_ERROR_KEY] = true;
        assert.strictEqual(originatesFromRejection(error), true);
    });

    it('should return false for objects with OPERATIONAL_ERROR_KEY set to false', function() {
        const error = {};
        error[OPERATIONAL_ERROR_KEY] = false;
        assert.strictEqual(originatesFromRejection(error), false);
    });

    it('should return false for objects with OPERATIONAL_ERROR_KEY set to non-boolean', function() {
        const error = {};
        error[OPERATIONAL_ERROR_KEY] = 'true';
        assert.strictEqual(originatesFromRejection(error), false);

        error[OPERATIONAL_ERROR_KEY] = 1;
        assert.strictEqual(originatesFromRejection(error), false);
    });

    it('should handle edge cases with large objects', function() {
        const largeObject = {};
        for (let i = 0; i < 10000; i++) {
            largeObject['key' + i] = 'value';
        }
        largeObject[OPERATIONAL_ERROR_KEY] = true;
        assert.strictEqual(originatesFromRejection(largeObject), true);
    });

    it('should handle edge cases with deeply nested objects', function() {
        const nestedObject = { a: { b: { c: { d: { e: {} } } } } };
        nestedObject.a.b.c.d.e[OPERATIONAL_ERROR_KEY] = true;
        assert.strictEqual(originatesFromRejection(nestedObject.a.b.c.d.e), true);
    });
});