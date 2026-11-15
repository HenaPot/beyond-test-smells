// Import necessary modules
const assert = require('assert');
const { describe, it } = require('mocha');

// Assume the existence of the function and the pattern
// Mock anyLoopPattern for testing purposes
const anyLoopPattern = {
    test: (type) => ['ForStatement', 'WhileStatement', 'DoWhileStatement'].includes(type)
};

// Mock implementation of isLoop function
function isLoop(node) {
    return Boolean(node && anyLoopPattern.test(node.type));
}

// Unit tests for isLoop function
describe('isLoop', function() {

    // Test valid loop types
    it('should return true for a node with type "ForStatement"', function() {
        const node = { type: 'ForStatement' };
        assert.strictEqual(isLoop(node), true);
    });

    it('should return true for a node with type "WhileStatement"', function() {
        const node = { type: 'WhileStatement' };
        assert.strictEqual(isLoop(node), true);
    });

    it('should return true for a node with type "DoWhileStatement"', function() {
        const node = { type: 'DoWhileStatement' };
        assert.strictEqual(isLoop(node), true);
    });

    // Test invalid types
    it('should return false for a node with type "IfStatement"', function() {
        const node = { type: 'IfStatement' };
        assert.strictEqual(isLoop(node), false);
    });

    it('should return false for a node with unknown type', function() {
        const node = { type: 'UnknownStatement' };
        assert.strictEqual(isLoop(node), false);
    });

    // Test edge cases
    it('should return false for null node', function() {
        assert.strictEqual(isLoop(null), false);
    });

    it('should return false for undefined node', function() {
        assert.strictEqual(isLoop(undefined), false);
    });

    it('should return false for node without type', function() {
        const node = {};
        assert.strictEqual(isLoop(node), false);
    });

    it('should return false for node with empty type', function() {
        const node = { type: '' };
        assert.strictEqual(isLoop(node), false);
    });

    it('should return false for node with non-string type', function() {
        const node = { type: 123 };
        assert.strictEqual(isLoop(node), false);
    });

    // Test boundary conditions
    it('should return false for empty object', function() {
        const node = {};
        assert.strictEqual(isLoop(node), false);
    });

    it('should return false for non-object input', function() {
        assert.strictEqual(isLoop('string'), false);
        assert.strictEqual(isLoop(42), false);
        assert.strictEqual(isLoop(true), false);
    });
});