const assert = require('assert');
const { isParenthesised } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('isParenthesised', function() {
    let mockSourceCode;

    beforeEach(function() {
        mockSourceCode = {
            getTokenBefore: function(node) {
                // Default mock return value
                return { value: '(', range: [0, node.range[0] - 1] };
            },
            getTokenAfter: function(node) {
                // Default mock return value
                return { value: ')', range: [node.range[1], node.range[1] + 1] };
            }
        };
    });

    it('should return true for nodes that are parenthesised', function() {
        const node = { range: [1, 2] };
        const result = isParenthesised(mockSourceCode, node);
        assert.strictEqual(result, true);
    });

    it('should return false if previous token is not "("', function() {
        mockSourceCode.getTokenBefore = function() {
            return { value: '{', range: [0, 0] };
        };
        
        const node = { range: [1, 2] };
        const result = isParenthesised(mockSourceCode, node);
        assert.strictEqual(result, false);
    });

    it('should return false if next token is not ")"', function() {
        mockSourceCode.getTokenAfter = function() {
            return { value: '}', range: [2, 3] };
        };
        
        const node = { range: [1, 2] };
        const result = isParenthesised(mockSourceCode, node);
        assert.strictEqual(result, false);
    });

    it('should return false if no previous token is found', function() {
        mockSourceCode.getTokenBefore = function() {
            return null;
        };
        
        const node = { range: [1, 2] };
        const result = isParenthesised(mockSourceCode, node);
        assert.strictEqual(result, false);
    });

    it('should return false if no next token is found', function() {
        mockSourceCode.getTokenAfter = function() {
            return null;
        };
        
        const node = { range: [1, 2] };
        const result = isParenthesised(mockSourceCode, node);
        assert.strictEqual(result, false);
    });

    it('should return false if previous token range is incorrect', function() {
        mockSourceCode.getTokenBefore = function() {
            return { value: '(', range: [0, 0] }; // incorrect range
        };
        
        const node = { range: [1, 2] };
        const result = isParenthesised(mockSourceCode, node);
        assert.strictEqual(result, false);
    });

    it('should return false if next token range is incorrect', function() {
        mockSourceCode.getTokenAfter = function() {
            return { value: ')', range: [3, 4] }; // incorrect range
        };
        
        const node = { range: [1, 2] };
        const result = isParenthesised(mockSourceCode, node);
        assert.strictEqual(result, false);
    });

    it('should handle node with empty range', function() {
        const node = { range: [] }; // edge case for empty range
        const result = isParenthesised(mockSourceCode, node);
        assert.strictEqual(result, false);
    });

    it('should handle null node', function() {
        const result = isParenthesised(mockSourceCode, null);
        assert.strictEqual(result, false);
    });

    it('should handle invalid token values gracefully', function() {
        mockSourceCode.getTokenBefore = function() {
            return { value: NaN, range: [0, 0] };
        };
        mockSourceCode.getTokenAfter = function() {
            return { value: NaN, range: [2, 3] };
        };

        const node = { range: [1, 2] };
        const result = isParenthesised(mockSourceCode, node);
        assert.strictEqual(result, false);
    });

    it('should return false if node is undefined', function() {
        const result = isParenthesised(mockSourceCode, undefined);
        assert.strictEqual(result, false);
    });
});