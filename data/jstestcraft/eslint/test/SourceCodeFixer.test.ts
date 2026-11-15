// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the module to be tested
const SourceCodeFixer = require(path.resolve('/UT/dataset/eslint/lib/linter/source-code-fixer.js'));

// Mocha test suite
describe('SourceCodeFixer', function() {
    
    // Test instantiation of SourceCodeFixer
    it('should create an object that is frozen', function() {
        const fixer = new SourceCodeFixer();
        assert.strictEqual(Object.isFrozen(fixer), true, 'fixer object should be frozen');
    });

    // Test that the SourceCodeFixer is an instance of itself
    it('should be an instance of SourceCodeFixer', function() {
        const fixer = new SourceCodeFixer();
        assert.strictEqual(fixer instanceof SourceCodeFixer, true, 'fixer should be an instance of SourceCodeFixer');
    });

    // Test immutability of SourceCodeFixer
    it('should not allow modification of its properties', function() {
        const fixer = new SourceCodeFixer();
        assert.throws(() => {
            fixer.newProperty = 'test';
        }, TypeError, 'Should not allow adding new properties to a frozen object');

        assert.throws(() => {
            delete fixer.newProperty;
        }, TypeError, 'Should not allow deleting properties of a frozen object');
    });

    // Test with invalid scenarios
    it('should handle incorrect instantiation scenarios gracefully', function() {
        assert.throws(() => {
            SourceCodeFixer.call(null);
        }, TypeError, 'Should throw TypeError when SourceCodeFixer is called with null context');

        assert.throws(() => {
            SourceCodeFixer.apply(undefined);
        }, TypeError, 'Should throw TypeError when SourceCodeFixer is called with undefined context');
    });

    // Ensure it does not allow extension
    it('should not allow extension of its instance', function() {
        const fixer = new SourceCodeFixer();
        assert.throws(() => {
            Object.defineProperty(fixer, 'extension', {
                value: 'not allowed'
            });
        }, TypeError, 'Should not allow defining properties on a frozen object');
    });

    // Test edge cases with different types
    it('should handle unexpected types gracefully', function() {
        assert.throws(() => {
            SourceCodeFixer.call('string');
        }, TypeError, 'Should throw TypeError when called with string context');

        assert.throws(() => {
            SourceCodeFixer.call(123);
        }, TypeError, 'Should throw TypeError when called with number context');

        assert.throws(() => {
            SourceCodeFixer.call([]);
        }, TypeError, 'Should throw TypeError when called with array context');
    });
});