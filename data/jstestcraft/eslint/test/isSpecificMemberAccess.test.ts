// Import necessary modules and utilities
const assert = require('assert');
const {
    isSpecificMemberAccess
} = require('/UT/dataset/eslint/lib/rules/utils/ast-utils');
const {
    skipChainExpression,
    isSpecificId,
    getStaticPropertyName,
    checkText
} = require('/UT/dataset/eslint/lib/rules/utils/ast-utils'); // Assume these functions are exported as needed

// Mock functions if not available or require isolation
// Placeholder implementations for utility functions
function mockSkipChainExpression(node) {
    return node;
}

function mockIsSpecificId(node, name) {
    return node && node.name === name;
}

function mockGetStaticPropertyName(node) {
    return node && node.property && node.property.name;
}

function mockCheckText(actual, expected) {
    return actual === expected;
}

// Stubs for the dependent functions
skipChainExpression = mockSkipChainExpression;
isSpecificId = mockIsSpecificId;
getStaticPropertyName = mockGetStaticPropertyName;
checkText = mockCheckText;

// Start Mocha test suite
describe('isSpecificMemberAccess', function() {

    it('should return false if node is not a MemberExpression', function() {
        const node = { type: 'Literal' };  // Non-MemberExpression node
        assert.strictEqual(isSpecificMemberAccess(node, 'objectName', 'propertyName'), false);
    });

    it('should return false if objectName does not match', function() {
        const node = {
            type: 'MemberExpression',
            object: { name: 'differentObject' }
        };
        assert.strictEqual(isSpecificMemberAccess(node, 'objectName', 'propertyName'), false);
    });

    it('should return false if the actualPropertyName is not a string', function() {
        const node = {
            type: 'MemberExpression',
            object: { name: 'objectName' },
            property: {}
        };
        getStaticPropertyName = function() { return {}; };  // Mock to return non-string
        assert.strictEqual(isSpecificMemberAccess(node, 'objectName', 'propertyName'), false);
    });

    it('should return false if propertyName does not match', function() {
        const node = {
            type: 'MemberExpression',
            object: { name: 'objectName' },
            property: { name: 'differentProperty' }
        };
        assert.strictEqual(isSpecificMemberAccess(node, 'objectName', 'propertyName'), false);
    });

    it('should return true for matching node, objectName, and propertyName', function() {
        const node = {
            type: 'MemberExpression',
            object: { name: 'objectName' },
            property: { name: 'propertyName' }
        };
        assert.strictEqual(isSpecificMemberAccess(node, 'objectName', 'propertyName'), true);
    });

    it('should handle null and undefined gracefully', function() {
        let node = null;
        assert.strictEqual(isSpecificMemberAccess(node, 'objectName', 'propertyName'), false);

        node = undefined;
        assert.strictEqual(isSpecificMemberAccess(node, 'objectName', 'propertyName'), false);
    });

    it('should return true even if propertyName is undefined', function() {
        const node = {
            type: 'MemberExpression',
            object: { name: 'objectName' },
            property: { name: 'anyProperty' }
        };
        assert.strictEqual(isSpecificMemberAccess(node, 'objectName', undefined), true);
    });

    it('should return true even if objectName is undefined', function() {
        const node = {
            type: 'MemberExpression',
            object: { name: 'anyObject' },
            property: { name: 'propertyName' }
        };
        assert.strictEqual(isSpecificMemberAccess(node, undefined, 'propertyName'), true);
    });

    it('should return true for empty object and property names', function() {
        const node = {
            type: 'MemberExpression',
            object: { name: '' },
            property: { name: '' }
        };
        assert.strictEqual(isSpecificMemberAccess(node, '', ''), true);
    });

    it('should handle complex nested objects properly', function() {
        const node = {
            type: 'MemberExpression',
            object: { name: 'nested' },
            property: { name: 'propertyName' }
        };
        assert.strictEqual(isSpecificMemberAccess(node, 'nested', 'propertyName'), true);
    });

    // Add more tests for edge cases and specific scenarios as necessary
});