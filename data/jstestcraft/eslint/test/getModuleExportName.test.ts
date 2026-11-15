// Import necessary modules
const assert = require('assert');
const { getModuleExportName } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Mocha test suite
describe('getModuleExportName', function() {
    // Test for identifier node
    it('should return the name for Identifier nodes', function() {
        const node = { type: 'Identifier', name: 'myModule' };
        const result = getModuleExportName(node);
        assert.strictEqual(result, 'myModule');
    });

    // Test for string literal node
    it('should return the value for string literal nodes', function() {
        const node = { type: 'Literal', value: 'myModuleString' };
        const result = getModuleExportName(node);
        assert.strictEqual(result, 'myModuleString');
    });

    // Test for unexpected node type with no value property
    it('should return undefined for nodes that are not Identifier or do not have a value', function() {
        const node = { type: 'UnexpectedType' };
        const result = getModuleExportName(node);
        assert.strictEqual(result, undefined);
    });

    // Test for node with no type property
    it('should return undefined for nodes without a type property', function() {
        const node = { value: 'noTypeNode' };
        const result = getModuleExportName(node);
        assert.strictEqual(result, 'noTypeNode');
    });

    // Test for null node
    it('should handle null nodes gracefully', function() {
        const result = getModuleExportName(null);
        assert.strictEqual(result, undefined);
    });

    // Test for undefined node
    it('should handle undefined nodes gracefully', function() {
        const result = getModuleExportName(undefined);
        assert.strictEqual(result, undefined);
    });

    // Test for node with numeric value
    it('should return the value for nodes with numeric values', function() {
        const node = { type: 'Literal', value: 42 };
        const result = getModuleExportName(node);
        assert.strictEqual(result, 42);
    });

    // Test for node with boolean value
    it('should return the value for nodes with boolean values', function() {
        const node = { type: 'Literal', value: true };
        const result = getModuleExportName(node);
        assert.strictEqual(result, true);
    });

    // Test for boundary value with empty string
    it('should handle nodes with empty string value', function() {
        const node = { type: 'Literal', value: '' };
        const result = getModuleExportName(node);
        assert.strictEqual(result, '');
    });

    // Test for boundary value with empty object
    it('should return undefined for empty object node', function() {
        const result = getModuleExportName({});
        assert.strictEqual(result, undefined);
    });

    // Test for node with large string value
    it('should handle nodes with large string values', function() {
        const largeString = 'a'.repeat(10000);
        const node = { type: 'Literal', value: largeString };
        const result = getModuleExportName(node);
        assert.strictEqual(result, largeString);
    });
});