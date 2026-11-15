// Import necessary modules and functions
const assert = require('assert');
const path = require('path');

// Absolute path for the module to test
const eslintModulePath = path.resolve('/UT/dataset/eslint/lib/eslint/eslint.js');

// Import the function to test
const { shouldUseFlatConfig } = require(eslintModulePath);

// Describe the test suite for `shouldUseFlatConfig` function
describe('shouldUseFlatConfig', function() {

    // Store the original environment variable to restore it after tests
    const originalEnv = process.env.ESLINT_USE_FLAT_CONFIG;

    // Reset the environment variable before each test
    beforeEach(function() {
        process.env.ESLINT_USE_FLAT_CONFIG = originalEnv;
    });

    // Test case: should return true when environment variable is undefined
    it('should return true when ESLINT_USE_FLAT_CONFIG is undefined', async function() {
        delete process.env.ESLINT_USE_FLAT_CONFIG;
        const result = await shouldUseFlatConfig();
        assert.strictEqual(result, true);
    });

    // Test case: should return true when environment variable is not "false"
    it('should return true when ESLINT_USE_FLAT_CONFIG is not "false"', async function() {
        process.env.ESLINT_USE_FLAT_CONFIG = 'true';
        const result = await shouldUseFlatConfig();
        assert.strictEqual(result, true);
    });

    // Test case: should return false when environment variable is "false"
    it('should return false when ESLINT_USE_FLAT_CONFIG is "false"', async function() {
        process.env.ESLINT_USE_FLAT_CONFIG = 'false';
        const result = await shouldUseFlatConfig();
        assert.strictEqual(result, false);
    });

    // Test case: should handle case sensitivity of the environment variable
    it('should return true when ESLINT_USE_FLAT_CONFIG is "False" (case-sensitive check)', async function() {
        process.env.ESLINT_USE_FLAT_CONFIG = 'False';
        const result = await shouldUseFlatConfig();
        assert.strictEqual(result, true);
    });

    // Cleanup after all tests
    after(function() {
        process.env.ESLINT_USE_FLAT_CONFIG = originalEnv;
    });
});