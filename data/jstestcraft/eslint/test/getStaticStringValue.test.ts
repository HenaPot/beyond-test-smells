const assert = require('assert');
const { getStaticStringValue } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('getStaticStringValue', () => {
    function isNullLiteral(node) {
        // Mock implementation of isNullLiteral function for testing
        return node.type === 'Literal' && node.value === null && node.raw === 'null';
    }

    it('should return "null" for a null literal node', () => {
        const node = { type: 'Literal', value: null, raw: 'null' };
        assert.strictEqual(getStaticStringValue(node), 'null');
    });

    it('should return the regex as a string for a literal regex node', () => {
        const node = { type: 'Literal', value: null, regex: { pattern: 'abc', flags: 'g' } };
        assert.strictEqual(getStaticStringValue(node), '/abc/g');
    });

    it('should return the bigint value as a string for a literal bigint node', () => {
        const node = { type: 'Literal', value: null, bigint: '12345678901234567890n' };
        assert.strictEqual(getStaticStringValue(node), '12345678901234567890n');
    });

    it('should return the string representation of a literal value node', () => {
        const node = { type: 'Literal', value: 123 };
        assert.strictEqual(getStaticStringValue(node), '123');
    });

    it('should return cooked value for a simple template literal node', () => {
        const node = { type: 'TemplateLiteral', expressions: [], quasis: [{ value: { cooked: 'Hello' } }] };
        assert.strictEqual(getStaticStringValue(node), 'Hello');
    });

    it('should return null for a template literal with expressions', () => {
        const node = { type: 'TemplateLiteral', expressions: [{}], quasis: [{ value: { cooked: 'Hello' } }] };
        assert.strictEqual(getStaticStringValue(node), null);
    });

    it('should return null for unhandled literal types', () => {
        const node = { type: 'Literal', value: null };
        assert.strictEqual(getStaticStringValue(node), null);
    });

    it('should return null for unsupported node types', () => {
        const node = { type: 'Identifier', name: 'x' };
        assert.strictEqual(getStaticStringValue(node), null);
    });

    it('should handle edge case: empty object', () => {
        const node = {};
        assert.strictEqual(getStaticStringValue(node), null);
    });

    it('should handle edge case: unexpected node structure', () => {
        const node = { type: 'Literal', value: undefined };
        assert.strictEqual(getStaticStringValue(node), 'undefined');
    });

    it('should handle edge case: literal with non-null value and no isNullLiteral function', () => {
        const node = { type: 'Literal', value: false };
        assert.strictEqual(getStaticStringValue(node), 'false');
    });

    it('should handle edge case: null input', () => {
        assert.strictEqual(getStaticStringValue(null), null);
    });

    it('should handle edge case: undefined input', () => {
        assert.strictEqual(getStaticStringValue(undefined), null);
    });

    it('should handle edge case: node with unexpected type property', () => {
        const node = { type: 'UnexpectedType', value: 'test' };
        assert.strictEqual(getStaticStringValue(node), null);
    });
});