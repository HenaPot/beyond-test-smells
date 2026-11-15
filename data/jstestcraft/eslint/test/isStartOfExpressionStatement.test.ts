// Import the function to be tested
const assert = require('assert');
const path = require('path');

// Absolute path to the module
const astUtilsPath = path.resolve('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');
const { isStartOfExpressionStatement } = require(astUtilsPath);

describe('isStartOfExpressionStatement', function () {

    it('should return true if the node is at the start of an ExpressionStatement', function () {
        const node = {
            range: [0, 1],
            parent: {
                type: 'ExpressionStatement',
                range: [0, 5]
            }
        };
        assert.strictEqual(isStartOfExpressionStatement(node), true);
    });

    it('should return false if the node is not at the start of an ExpressionStatement', function () {
        const node = {
            range: [0, 1],
            parent: {
                type: 'OtherNodeType',
                range: [0, 5]
            }
        };
        assert.strictEqual(isStartOfExpressionStatement(node), false);
    });

    it('should return true if node has multiple ancestors but starts with ExpressionStatement', function () {
        const node = {
            range: [0, 1],
            parent: {
                type: 'OtherNodeType',
                range: [0, 5],
                parent: {
                    type: 'ExpressionStatement',
                    range: [0, 10]
                }
            }
        };
        assert.strictEqual(isStartOfExpressionStatement(node), true);
    });

    it('should handle null node gracefully', function () {
        assert.strictEqual(isStartOfExpressionStatement(null), false);
    });

    it('should handle node with undefined parent', function () {
        const node = {
            range: [0, 1]
        };
        assert.strictEqual(isStartOfExpressionStatement(node), false);
    });

    it('should return false if the ancestor is null', function () {
        const node = {
            range: [0, 1],
            parent: null
        };
        assert.strictEqual(isStartOfExpressionStatement(node), false);
    });

    it('should handle node with no range property', function () {
        const node = {
            parent: {
                type: 'ExpressionStatement',
                range: [0, 5]
            }
        };
        assert.strictEqual(isStartOfExpressionStatement(node), false);
    });

    it('should handle node with empty range array', function () {
        const node = {
            range: [],
            parent: {
                type: 'ExpressionStatement',
                range: [0, 5]
            }
        };
        assert.strictEqual(isStartOfExpressionStatement(node), false);
    });

    it('should handle node with incorrect range types', function () {
        const node = {
            range: ['a', 'b'],
            parent: {
                type: 'ExpressionStatement',
                range: [0, 5]
            }
        };
        assert.strictEqual(isStartOfExpressionStatement(node), false);
    });

    it('should return false for nodes with non-matching range starts in the ancestors', function () {
        const node = {
            range: [0, 1],
            parent: {
                range: [1, 5],
                parent: {
                    type: 'ExpressionStatement',
                    range: [2, 10]
                }
            }
        };
        assert.strictEqual(isStartOfExpressionStatement(node), false);
    });

});