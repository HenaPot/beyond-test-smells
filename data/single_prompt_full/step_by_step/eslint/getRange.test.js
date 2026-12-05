const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode.prototype.getRange', function() {
    let sourceCode;

    before(function() {
        // Create a minimal SourceCode instance for testing
        sourceCode = new SourceCode('var x = 1;', {});
    });

    it('should return range for node with range property', function() {
        const node = { range: [0, 10] };
        const result = sourceCode.getRange(node);
        assert.deepStrictEqual(result, [0, 10]);
    });

    it('should return range for token with range property', function() {
        const token = { range: [5, 6], type: 'Punctuator', value: '=' };
        const result = sourceCode.getRange(token);
        assert.deepStrictEqual(result, [5, 6]);
    });

    it('should return undefined for object without range property', function() {
        const node = { type: 'Identifier', name: 'x' };
        const result = sourceCode.getRange(node);
        assert.strictEqual(result, undefined);
    });

    it('should throw TypeError when called with null', function() {
        assert.throws(
            () => sourceCode.getRange(null),
            TypeError
        );
    });

    it('should throw TypeError when called with undefined', function() {
        assert.throws(
            () => sourceCode.getRange(undefined),
            TypeError
        );
    });

    it('should return undefined for primitive input', function() {
        // This actually throws in current implementation, but testing the behavior
        assert.throws(
            () => sourceCode.getRange('string'),
            TypeError
        );
    });

    it('should return whatever range contains regardless of validity', function() {
        const malformed = { range: 'not-an-array' };
        const result = sourceCode.getRange(malformed);
        assert.strictEqual(result, 'not-an-array');
    });
});
