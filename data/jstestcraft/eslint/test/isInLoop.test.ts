// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { isInLoop } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Mock helper functions that would be used in the actual implementation
function isFunction(node) {
    // Replace with actual logic or keep as a stub for testing purposes
    return node && node.type === 'Function';
}

function isLoop(node) {
    // Replace with actual logic or keep as a stub for testing purposes
    return node && (node.type === 'ForStatement' || node.type === 'WhileStatement');
}

// Define the test suite
describe('isInLoop', function() {

    // Test with node inside a loop
    it('should return true for a node inside a loop', function() {
        const node = {
            parent: {
                type: 'ForStatement',
                parent: null
            }
        };
        assert.strictEqual(isInLoop(node), true);
    });

    // Test with node not inside a loop
    it('should return false for a node not inside a loop', function() {
        const node = {
            parent: {
                type: 'Function',
                parent: null
            }
        };
        assert.strictEqual(isInLoop(node), false);
    });

    // Test with node at top level (no parent)
    it('should return false for a top-level node', function() {
        const node = {
            parent: null
        };
        assert.strictEqual(isInLoop(node), false);
    });

    // Test with node being null
    it('should return false for a null node', function() {
        assert.strictEqual(isInLoop(null), false);
    });

    // Test with node having a cyclic reference
    it('should handle cyclic node references without infinite loop', function() {
        const node = {
            parent: {
                type: 'ForStatement',
                parent: null
            }
        };
        node.parent.parent = node; // Create cyclic reference
        assert.strictEqual(isInLoop(node), true);
    });

    // Test with undefined node
    it('should return false for an undefined node', function() {
        assert.strictEqual(isInLoop(undefined), false);
    });

    // Test with node not having a parent property
    it('should return false when node does not have parent property', function() {
        const node = {};
        assert.strictEqual(isInLoop(node), false);
    });

    // Test with node having a non-object parent
    it('should return false when node has non-object parent', function() {
        const node = {
            parent: 'notAnObject'
        };
        assert.strictEqual(isInLoop(node), false);
    });

    // Test with node having a function type parent
    it('should return false when node parent is a function type', function() {
        const node = {
            parent: {
                type: 'Function',
                parent: null
            }
        };
        assert.strictEqual(isInLoop(node), false);
    });

    // Test with node having different types of loop parents
    it('should return true when node is part of a while loop', function() {
        const node = {
            parent: {
                type: 'WhileStatement',
                parent: null
            }
        };
        assert.strictEqual(isInLoop(node), true);
    });
});