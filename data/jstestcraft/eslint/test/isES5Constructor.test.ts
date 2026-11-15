// Import the required modules for testing
const assert = require('assert');

// Assuming the function is exported from the given path
const { isES5Constructor } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Mock function for startsWithUpperCase, since it is used within isES5Constructor
function startsWithUpperCase(str) {
    if (typeof str !== 'string' || !str.length) return false;
    return /^[A-Z]/.test(str);
}

// Unit tests for isES5Constructor
describe('isES5Constructor', function () {

    it('should return true for nodes with id starting with an uppercase letter', function () {
        const node = { id: { name: 'ConstructorName' } };
        assert.strictEqual(isES5Constructor(node), true);
    });

    it('should return false for nodes with id starting with a lowercase letter', function () {
        const node = { id: { name: 'constructorName' } };
        assert.strictEqual(isES5Constructor(node), false);
    });

    it('should return false for nodes without id', function () {
        const node = {};
        assert.strictEqual(isES5Constructor(node), false);
    });

    it('should return false for nodes with id as null', function () {
        const node = { id: null };
        assert.strictEqual(isES5Constructor(node), false);
    });

    it('should return false for nodes with empty string name', function () {
        const node = { id: { name: '' } };
        assert.strictEqual(isES5Constructor(node), false);
    });

    it('should return false for nodes with non-string name', function () {
        const node = { id: { name: 123 } };
        assert.strictEqual(isES5Constructor(node), false);
    });

    it('should handle edge case with special characters in name', function () {
        const node = { id: { name: '!@#' } };
        assert.strictEqual(isES5Constructor(node), false);
    });

    it('should handle edge case with name starting with non-ASCII uppercase letter', function () {
        const node = { id: { name: 'Ñame' } };
        assert.strictEqual(isES5Constructor(node), false);
    });

    it('should handle edge case with very long name', function () {
        const node = { id: { name: 'A'.repeat(1000) } };
        assert.strictEqual(isES5Constructor(node), true);
    });

});