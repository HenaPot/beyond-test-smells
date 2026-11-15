// Import the `normalizePackageName` function using CJS standard require
const assert = require('assert');
const { normalizePackageName } = require('/UT/dataset/eslint/lib/shared/naming');

// Mocha test suite
describe('normalizePackageName', () => {

    // Test with regular package names
    it('should return the package name with prefix if not scoped and does not start with prefix', () => {
        assert.strictEqual(normalizePackageName('mypackage', 'eslint'), 'eslint-mypackage');
    });

    it('should not modify the package name if it already starts with the prefix', () => {
        assert.strictEqual(normalizePackageName('eslint-mypackage', 'eslint'), 'eslint-mypackage');
    });

    // Test with Windows path separators
    it('should normalize Windows path separators to Unix', () => {
        assert.strictEqual(normalizePackageName('eslint\\mypackage', 'eslint'), 'eslint/mypackage');
    });

    // Test with scoped package names
    it('should add prefix correctly for scoped packages', () => {
        assert.strictEqual(normalizePackageName('@scope/mypackage', 'eslint'), '@scope/eslint-mypackage');
    });

    it('should not add prefix if scoped package already includes it correctly', () => {
        assert.strictEqual(normalizePackageName('@scope/eslint-mypackage', 'eslint'), '@scope/eslint-mypackage');
    });

    it('should handle scoped package shortcut without a package name', () => {
        assert.strictEqual(normalizePackageName('@scope', 'eslint'), '@scope/eslint');
    });

    // Edge cases
    it('should handle empty string package name', () => {
        assert.strictEqual(normalizePackageName('', 'eslint'), 'eslint-');
    });

    it('should handle null package name gracefully', () => {
        assert.strictEqual(normalizePackageName(null, 'eslint'), 'eslint-null');
    });

    it('should handle undefined package name gracefully', () => {
        assert.strictEqual(normalizePackageName(undefined, 'eslint'), 'eslint-undefined');
    });

    it('should handle numeric package name', () => {
        assert.strictEqual(normalizePackageName(123, 'eslint'), 'eslint-123');
    });

    it('should handle package name with special characters', () => {
        assert.strictEqual(normalizePackageName('my@package!', 'eslint'), 'eslint-my@package!');
    });

    it('should correctly handle already prefixed scoped package', () => {
        assert.strictEqual(normalizePackageName('@scope/eslint', 'eslint'), '@scope/eslint');
    });

    // Test boundary conditions
    it('should correctly handle package name with minimum length', () => {
        assert.strictEqual(normalizePackageName('a', 'eslint'), 'eslint-a');
    });

    it('should correctly handle very long package names', () => {
        const longName = 'a'.repeat(1000);
        assert.strictEqual(normalizePackageName(longName, 'eslint'), `eslint-${longName}`);
    });

    // Test malformed inputs
    it('should properly handle inputs with path traversal sequences', () => {
        assert.strictEqual(normalizePackageName('../etc/passwd', 'eslint'), 'eslint-../etc/passwd');
    });

    it('should handle package names with spaces', () => {
        assert.strictEqual(normalizePackageName('my package', 'eslint'), 'eslint-my package');
    });

    // Security related tests
    it('should not break with inputs that look like regex injection', () => {
        assert.strictEqual(normalizePackageName('(a|b)', 'eslint'), 'eslint-(a|b)');
    });

    it('should handle package names with unicode characters', () => {
        assert.strictEqual(normalizePackageName('mypackage\u00A9', 'eslint'), 'eslint-mypackage\u00A9');
    });
  
    // Handle prefix with special characters
    it('should handle prefix with special characters', () => {
        assert.strictEqual(normalizePackageName('mypackage', 'eslint!'), 'eslint!-mypackage');
    });

});