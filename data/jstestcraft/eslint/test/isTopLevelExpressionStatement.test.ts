// Import the required modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { isTopLevelExpressionStatement } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Describe the test suite
describe('isTopLevelExpressionStatement', function () {
    
    // Test when node is not an ExpressionStatement
    it('should return false if node type is not ExpressionStatement', function () {
        const node = { type: 'Literal' };
        assert.strictEqual(isTopLevelExpressionStatement(node), false);
    });

    // Test when node is an ExpressionStatement and parent is Program
    it('should return true if node is an ExpressionStatement and parent is Program', function () {
        const node = { type: 'ExpressionStatement', parent: { type: 'Program' } };
        assert.strictEqual(isTopLevelExpressionStatement(node), true);
    });

    // Test when node is an ExpressionStatement and parent is TSModuleBlock
    it('should return true if node is an ExpressionStatement and parent is TSModuleBlock', function () {
        const node = { type: 'ExpressionStatement', parent: { type: 'TSModuleBlock' } };
        assert.strictEqual(isTopLevelExpressionStatement(node), true);
    });

    // Test when node is an ExpressionStatement and parent is BlockStatement with function parent
    it('should return true if node is an ExpressionStatement and parent is BlockStatement with a function parent', function () {
        const node = { 
            type: 'ExpressionStatement', 
            parent: { 
                type: 'BlockStatement', 
                parent: { type: 'FunctionDeclaration' }
            }
        };
        assert.strictEqual(isTopLevelExpressionStatement(node), true);
    });

    // Test when node is an ExpressionStatement and parent is BlockStatement with non-function parent
    it('should return false if node is an ExpressionStatement and parent is BlockStatement with a non-function parent', function () {
        const node = { 
            type: 'ExpressionStatement', 
            parent: { 
                type: 'BlockStatement', 
                parent: { type: 'IfStatement' }
            }
        };
        assert.strictEqual(isTopLevelExpressionStatement(node), false);
    });

    // Test with null input
    it('should handle null input gracefully', function () {
        assert.strictEqual(isTopLevelExpressionStatement(null), false);
    });

    // Test with undefined input
    it('should handle undefined input gracefully', function () {
        assert.strictEqual(isTopLevelExpressionStatement(undefined), false);
    });

    // Test with malformed node object
    it('should handle malformed node object gracefully', function () {
        const node = { someRandomProperty: 'randomValue' };
        assert.strictEqual(isTopLevelExpressionStatement(node), false);
    });

    // Test with missing parent property
    it('should return false if node is an ExpressionStatement without a parent property', function () {
        const node = { type: 'ExpressionStatement' };
        assert.strictEqual(isTopLevelExpressionStatement(node), false);
    });

    // Test with missing type property
    it('should return false if node does not have a type property', function () {
        const node = { parent: { type: 'Program' } };
        assert.strictEqual(isTopLevelExpressionStatement(node), false);
    });

    // Test with large nested structure
    it('should handle large nested structures without crashing', function () {
        const node = { 
            type: 'ExpressionStatement', 
            parent: { 
                type: 'BlockStatement', 
                parent: { 
                    type: 'FunctionDeclaration', 
                    parent: { 
                        type: 'Program', 
                        parent: {
                            type: 'TSModuleBlock'
                        }
                    }
                }
            }
        };
        assert.strictEqual(isTopLevelExpressionStatement(node), true);
    });

});