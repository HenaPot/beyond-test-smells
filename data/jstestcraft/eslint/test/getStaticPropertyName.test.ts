const assert = require('assert');
const { getStaticPropertyName } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils');

describe('getStaticPropertyName', function () {
    
    it('should return null for null input', function () {
        assert.strictEqual(getStaticPropertyName(null), null);
    });

    it('should return null for undefined input', function () {
        assert.strictEqual(getStaticPropertyName(undefined), null);
    });

    it('should handle ChainExpression node recursively', function () {
        const node = { type: 'ChainExpression', expression: { type: 'Property', key: { type: 'Identifier', name: 'foo' } } };
        assert.strictEqual(getStaticPropertyName(node), 'foo');
    });

    it('should return property name for Property node', function () {
        const node = { type: 'Property', key: { type: 'Identifier', name: 'bar' } };
        assert.strictEqual(getStaticPropertyName(node), 'bar');
    });

    it('should return static string value for computed Property node', function () {
        const node = { type: 'Property', key: { type: 'Literal', value: 'baz' }, computed: true };
        assert.strictEqual(getStaticPropertyName(node), 'baz');
    });

    it('should return method name for MethodDefinition node', function () {
        const node = { type: 'MethodDefinition', key: { type: 'Identifier', name: 'qux' } };
        assert.strictEqual(getStaticPropertyName(node), 'qux');
    });

    it('should return property name for MemberExpression node', function () {
        const node = { type: 'MemberExpression', property: { type: 'Identifier', name: 'corge' } };
        assert.strictEqual(getStaticPropertyName(node), 'corge');
    });

    it('should return static string value for computed MemberExpression node', function () {
        const node = { type: 'MemberExpression', property: { type: 'Literal', value: 'grault' }, computed: true };
        assert.strictEqual(getStaticPropertyName(node), 'grault');
    });

    it('should return null for nodes of unknown type', function () {
        const node = { type: 'UnknownType', key: { type: 'Identifier', name: 'garply' } };
        assert.strictEqual(getStaticPropertyName(node), null);
    });

    it('should return null if property is undefined', function () {
        const node = { type: 'Property' };
        assert.strictEqual(getStaticPropertyName(node), null);
    });

    it('should handle nested member expressions', function () {
        const node = { type: 'ChainExpression', expression: { type: 'MemberExpression', property: { type: 'Literal', value: 'waldo' }, computed: true } };
        assert.strictEqual(getStaticPropertyName(node), 'waldo');
    });

});