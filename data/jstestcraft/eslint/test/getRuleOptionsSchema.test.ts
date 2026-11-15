// test/config.test.js

const assert = require('assert');
const { getRuleOptionsSchema } = require('/UT/dataset/eslint/lib/config/config');

describe('getRuleOptionsSchema', function() {
    const noOptionsSchema = { type: 'object', properties: {}, additionalProperties: false };

    it('should return default schema when rule.meta is undefined', function() {
        const rule = {};
        const expected = { ...noOptionsSchema };
        const result = getRuleOptionsSchema(rule);
        assert.deepStrictEqual(result, expected);
    });

    it('should return default schema when rule.meta.schema is undefined', function() {
        const rule = { meta: {} };
        const expected = { ...noOptionsSchema };
        const result = getRuleOptionsSchema(rule);
        assert.deepStrictEqual(result, expected);
    });

    it('should return null when rule.meta.schema is false', function() {
        const rule = { meta: { schema: false } };
        const result = getRuleOptionsSchema(rule);
        assert.strictEqual(result, null);
    });

    it('should throw a TypeError when rule.meta.schema is not an object or array', function() {
        const rule = { meta: { schema: 'invalid' } };
        assert.throws(() => getRuleOptionsSchema(rule), TypeError, "Rule's `meta.schema` must be an array or object");
    });

    it('should return a JSON schema for an array schema with items', function() {
        const schemaArray = [{ type: 'string' }, { type: 'number' }];
        const rule = { meta: { schema: schemaArray } };
        const expected = {
            type: 'array',
            items: schemaArray,
            minItems: 0,
            maxItems: schemaArray.length,
        };
        const result = getRuleOptionsSchema(rule);
        assert.deepStrictEqual(result, expected);
    });

    it('should return default schema for an empty array schema', function() {
        const rule = { meta: { schema: [] } };
        const expected = { ...noOptionsSchema };
        const result = getRuleOptionsSchema(rule);
        assert.deepStrictEqual(result, expected);
    });

    it('should return the schema directly when it is a valid object', function() {
        const schemaObject = { type: 'object', properties: { option: { type: 'string' } }, additionalProperties: false };
        const rule = { meta: { schema: schemaObject } };
        const result = getRuleOptionsSchema(rule);
        assert.strictEqual(result, schemaObject);
    });

    // Edge cases
    it('should throw a TypeError for null schema', function() {
        const rule = { meta: { schema: null } };
        assert.throws(() => getRuleOptionsSchema(rule), TypeError, "Rule's `meta.schema` must be an array or object");
    });

    it('should handle empty rule object gracefully', function() {
        const rule = { meta: { schema: undefined } };
        const expected = { ...noOptionsSchema };
        const result = getRuleOptionsSchema(rule);
        assert.deepStrictEqual(result, expected);
    });

    it('should handle schema with non-array, non-object type', function() {
        const rule = { meta: { schema: 123 } };
        assert.throws(() => getRuleOptionsSchema(rule), TypeError, "Rule's `meta.schema` must be an array or object");
    });
});