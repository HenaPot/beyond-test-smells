// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the Config class
const { Config } = require('/UT/dataset/eslint/lib/config/config.js');

// Describe the test suite for the static method `getRuleNumericSeverity` from Config class
describe('Config.getRuleNumericSeverity', function() {
    
    // Mock severities map for testing
    const severities = new Map([
        ['error', 2],
        ['warn', 1],
        ['off', 0]
    ]);

    // Override severities used in the method for isolation
    before(function() {
        this.originalSeverities = global.severities;
        global.severities = severities;
    });

    after(function() {
        global.severities = this.originalSeverities;
    });

    it('should return numeric severity for valid severity string', function() {
        assert.strictEqual(Config.getRuleNumericSeverity('error'), 2);
        assert.strictEqual(Config.getRuleNumericSeverity('warn'), 1);
        assert.strictEqual(Config.getRuleNumericSeverity('off'), 0);
    });

    it('should return numeric severity for array with valid severity string', function() {
        assert.strictEqual(Config.getRuleNumericSeverity(['error']), 2);
        assert.strictEqual(Config.getRuleNumericSeverity(['warn']), 1);
        assert.strictEqual(Config.getRuleNumericSeverity(['off']), 0);
    });

    it('should return 0 for invalid severity string', function() {
        assert.strictEqual(Config.getRuleNumericSeverity('invalid'), 0);
    });

    it('should return 0 for array with invalid severity string', function() {
        assert.strictEqual(Config.getRuleNumericSeverity(['invalid']), 0);
    });

    it('should handle mixed case severity strings', function() {
        assert.strictEqual(Config.getRuleNumericSeverity('ERROR'), 2);
        assert.strictEqual(Config.getRuleNumericSeverity('Warn'), 1);
        assert.strictEqual(Config.getRuleNumericSeverity('OfF'), 0);
    });

    it('should return 0 for non-string values', function() {
        assert.strictEqual(Config.getRuleNumericSeverity(null), 0);
        assert.strictEqual(Config.getRuleNumericSeverity(undefined), 0);
        assert.strictEqual(Config.getRuleNumericSeverity(NaN), 0);
        assert.strictEqual(Config.getRuleNumericSeverity(123), 0);
        assert.strictEqual(Config.getRuleNumericSeverity({}), 0);
        assert.strictEqual(Config.getRuleNumericSeverity([]), 0);
    });

    it('should return 0 if severity is an array with non-string values', function() {
        assert.strictEqual(Config.getRuleNumericSeverity([null]), 0);
        assert.strictEqual(Config.getRuleNumericSeverity([undefined]), 0);
        assert.strictEqual(Config.getRuleNumericSeverity([NaN]), 0);
        assert.strictEqual(Config.getRuleNumericSeverity([123]), 0);
        assert.strictEqual(Config.getRuleNumericSeverity([{}]), 0);
        assert.strictEqual(Config.getRuleNumericSeverity([['error']]), 0); // nested array
    });

    it('should correctly handle empty array', function() {
        assert.strictEqual(Config.getRuleNumericSeverity([]), 0);
    });
});