// Import the required modules
const assert = require('assert');
const path = require('path');

// Assuming the function isSpecificId is exported from the file
const { isSpecificId } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Mock the checkText function as it is used within isSpecificId
function checkText(nodeName, name) {
    return nodeName === name;
}

describe('isSpecificId', function() {

    // Test with valid identifier and expected name
    it('should return true for node with type "Identifier" and matching name', function() {
        const node = { type: 'Identifier', name: 'testName' };
        const result = isSpecificId(node, 'testName');
        assert.strictEqual(result, true);
    });

    // Test with valid identifier and non-matching name
    it('should return false for node with type "Identifier" but non-matching name', function() {
        const node = { type: 'Identifier', name: 'testName' };
        const result = isSpecificId(node, 'differentName');
        assert.strictEqual(result, false);
    });

    // Test with non-Identifier type
    it('should return false for node with type other than "Identifier"', function() {
        const node = { type: 'Literal', name: 'testName' };
        const result = isSpecificId(node, 'testName');
        assert.strictEqual(result, false);
    });

    // Edge Case: Test with null node
    it('should return false for null node', function() {
        const result = isSpecificId(null, 'testName');
        assert.strictEqual(result, false);
    });

    // Edge Case: Test with undefined node
    it('should return false for undefined node', function() {
        const result = isSpecificId(undefined, 'testName');
        assert.strictEqual(result, false);
    });

    // Edge Case: Test with empty object node
    it('should return false for node with empty object', function() {
        const node = {};
        const result = isSpecificId(node, 'testName');
        assert.strictEqual(result, false);
    });

    // Edge Case: Test with non-string name
    it('should return false for non-string name', function() {
        const node = { type: 'Identifier', name: 'testName' };
        const result = isSpecificId(node, 123);
        assert.strictEqual(result, false);
    });

    // Test with numeric type instead of string
    it('should return false if node.name is not a string', function() {
        const node = { type: 'Identifier', name: 123 };
        const result = isSpecificId(node, '123');
        assert.strictEqual(result, false);
    });

    // Test with NaN as name
    it('should return false when name is NaN', function() {
        const node = { type: 'Identifier', name: 'testName' };
        const result = isSpecificId(node, NaN);
        assert.strictEqual(result, false);
    });

    // Test with node and name having the same but empty string
    it('should return true when node name and given name are both empty strings', function() {
        const node = { type: 'Identifier', name: '' };
        const result = isSpecificId(node, '');
        assert.strictEqual(result, true);
    });
});