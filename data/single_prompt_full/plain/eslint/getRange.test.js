const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.prototype.getRange', function() {
    // Create a fake SourceCode instance for testing
    const sourceCode = new eslint.SourceCode();

    // Mock node/token objects with range property
    const nodeWithRange = {
        type: 'Identifier',
        name: 'foo',
        range: [0, 3]
    };

    const tokenWithRange = {
        type: 'Punctuator',
        value: '=',
        range: [4, 5]
    };

    const nodeWithoutRange = {
        type: 'Literal',
        value: 42
    };

    it('should return the range array for a node with range property', function() {
        const result = sourceCode.getRange(nodeWithRange);
        assert.deepStrictEqual(result, [0, 3]);
    });

    it('should return the range array for a token with range property', function() {
        const result = sourceCode.getRange(tokenWithRange);
        assert.deepStrictEqual(result, [4, 5]);
    });

    it('should return undefined for a node without range property', function() {
        const result = sourceCode.getRange(nodeWithoutRange);
        assert.strictEqual(result, undefined);
    });

    it('should throw TypeError when called with null or undefined', function() {
        assert.throws(() => sourceCode.getRange(null), TypeError);
        assert.throws(() => sourceCode.getRange(undefined), TypeError);
    });

    it('should return range for objects with numeric range properties', function() {
        const numericRangeObj = {
            range: [10, 20]
        };
        const result = sourceCode.getRange(numericRangeObj);
        assert.deepStrictEqual(result, [10, 20]);
    });
});
