// Import necessary modules
const assert = require('assert');
const { RuleConfigSet } = require('/UT/dataset/eslint/tools/config-rule');
const { generateConfigsFromSchema } = require('/UT/dataset/eslint/tools/config-rule');

describe('generateConfigsFromSchema', function() {
    // Mock RuleConfigSet for testing
    class MockRuleConfigSet {
        constructor() {
            this.enums = [];
            this.objects = [];
            this.severityAdded = false;
            this.ruleConfigs = [];
        }

        addEnums(enumArray) {
            this.enums.push(...enumArray);
        }

        addObject(obj) {
            if (obj && typeof obj === 'object') {
                this.objects.push(obj);
                return true;
            }
            return false;
        }

        addErrorSeverity() {
            this.severityAdded = true;
        }
    }

    // Replace RuleConfigSet with mock version in tests
    beforeEach(function() {
        this.originalRuleConfigSet = RuleConfigSet;
        global.RuleConfigSet = MockRuleConfigSet;
    });

    afterEach(function() {
        global.RuleConfigSet = this.originalRuleConfigSet;
    });

    it('should add enums from schema', function() {
        const schema = [{ enum: ['option1', 'option2'] }];
        const result = generateConfigsFromSchema(schema);
        assert.deepStrictEqual(result.enums, ['option1', 'option2']);
    });

    it('should add object when type is "object"', function() {
        const obj = { type: 'object' };
        const schema = [obj];
        const result = generateConfigsFromSchema(schema);
        assert.deepStrictEqual(result.objects, [obj]);
    });

    it('should stop processing further options if unknown type is encountered', function() {
        const schema = [
            { type: 'object' },
            { type: 'unknown' },
            { type: 'object' }
        ];
        const result = generateConfigsFromSchema(schema);
        assert.strictEqual(result.objects.length, 1, 'Should only add the first object.');
    });

    it('should not add objects if addObject returns false', function() {
        const schema = [{ type: 'object', fake: 'fake' }];
        const result = generateConfigsFromSchema(schema);

        assert.strictEqual(result.objects.length, 0, 'Should not add any object if addObject returns false.');
    });

    it('should add error severity', function() {
        const schema = [];
        const result = generateConfigsFromSchema(schema);

        assert.strictEqual(result.severityAdded, true, 'Error severity should be added.');
    });

    it('should handle empty schema array without error', function() {
        const schema = [];
        const result = generateConfigsFromSchema(schema);

        assert.deepStrictEqual(result.ruleConfigs, [], 'Result should be an empty array.');
    });

    it('should handle null schema input gracefully', function() {
        const result = generateConfigsFromSchema(null);

        assert.deepStrictEqual(result.ruleConfigs, [], 'Result should be an empty array.');
    });

    it('should handle undefined schema input gracefully', function() {
        const result = generateConfigsFromSchema(undefined);

        assert.deepStrictEqual(result.ruleConfigs, [], 'Result should be an empty array.');
    });

    it('should handle array with non-object entries without error', function() {
        const schema = [42, 'string', true];
        const result = generateConfigsFromSchema(schema);

        assert.deepStrictEqual(result.ruleConfigs, [], 'Result should be an empty array.');
    });

    it('should handle schema with mixed valid and invalid entries', function() {
        const schema = [
            { enum: ['valid'] },
            { type: 'object' },
            'invalid',
            { unknown: true }
        ];
        const result = generateConfigsFromSchema(schema);

        assert.deepStrictEqual(result.enums, ['valid']);
        assert.strictEqual(result.objects.length, 1);
        assert.strictEqual(result.severityAdded, true);
    });

    // Add additional tests for edge cases and error handling

    it('should throw an error if schema contains circular references', function() {
        const a = {};
        a.self = a;  // Circular reference
        const schema = [a];

        assert.throws(() => generateConfigsFromSchema(schema), /TypeError/, 'Should throw TypeError on circular reference');
    });
});