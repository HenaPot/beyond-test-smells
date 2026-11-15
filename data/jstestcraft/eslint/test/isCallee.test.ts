const assert = require('assert');
const { isCallee } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('isCallee', function () {
    
    it('should return true when node is the callee of a CallExpression', function () {
        const node = {
            parent: {
                type: "CallExpression",
                callee: {}
            }
        };
        node.parent.callee = node;
        assert.strictEqual(isCallee(node), true);
    });

    it('should return false when node parent is not a CallExpression', function () {
        const node = {
            parent: {
                type: "BinaryExpression",
                callee: {}
            }
        };
        node.parent.callee = node;
        assert.strictEqual(isCallee(node), false);
    });

    it('should return false when node is not the callee of the CallExpression', function () {
        const node = {
            parent: {
                type: "CallExpression",
                callee: {}
            }
        };
        assert.strictEqual(isCallee(node), false);
    });

    it('should handle null, undefined, and other falsy inputs gracefully', function () {
        assert.strictEqual(isCallee(null), false);
        assert.strictEqual(isCallee(undefined), false);
    });

    it('should handle nodes with invalid parent structures gracefully', function () {
        const node = {
            parent: null
        };
        assert.throws(() => isCallee(node), TypeError);
    });

    it('should handle empty nodes gracefully', function () {
        const node = {};
        assert.throws(() => isCallee(node), TypeError);
    });

    it('should return false for nodes with unexpected data types', function () {
        const node = {
            parent: {
                type: "CallExpression",
                callee: "not a node object"
            }
        };
        assert.strictEqual(isCallee(node), false);
    });

    it('should return false when parent is an array', function () {
        const node = {
            parent: []
        };
        assert.throws(() => isCallee(node), TypeError);
    });

    it('should return false for nodes that are not objects', function () {
        assert.strictEqual(isCallee("string"), false);
        assert.strictEqual(isCallee(123), false);
    });

});