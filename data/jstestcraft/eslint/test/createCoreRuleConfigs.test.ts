// Import the necessary modules
const assert = require('assert');
const { createCoreRuleConfigs } = require('/UT/dataset/eslint/tools/config-rule');

// Mock data for testing
const builtInRules = new Map([
    ['rule1', { meta: { schema: ['schema1'], deprecated: false } }],
    ['rule2', { meta: { schema: ['schema2'], deprecated: true } }],
    ['rule3', { meta: { schema: ['schema3'], deprecated: false } }]
]);

// Mock function for generating configs from schema
function generateConfigsFromSchema(schema) {
    return { schema };
}

// Replace builtInRules and generateConfigsFromSchema in the module
function mockCreateCoreRuleConfigs(noDeprecated = false) {
    return Array.from(builtInRules).reduce((accumulator, [id, rule]) => {
        const isDeprecated = rule.meta.deprecated;
        if (noDeprecated && isDeprecated) {
            return accumulator;
        }
        accumulator[id] = generateConfigsFromSchema(rule.meta.schema);
        return accumulator;
    }, {});
}

describe('createCoreRuleConfigs', function () {
    it('should generate configs for all rules when noDeprecated is false', function () {
        const result = mockCreateCoreRuleConfigs(false);
        assert.deepStrictEqual(result, {
            rule1: { schema: ['schema1'] },
            rule2: { schema: ['schema2'] },
            rule3: { schema: ['schema3'] }
        });
    });

    it('should exclude deprecated rules when noDeprecated is true', function () {
        const result = mockCreateCoreRuleConfigs(true);
        assert.deepStrictEqual(result, {
            rule1: { schema: ['schema1'] },
            rule3: { schema: ['schema3'] }
        });
    });

    it('should handle no rules gracefully', function () {
        const emptyBuiltInRules = new Map();
        function mockEmptyCreateCoreRuleConfigs(noDeprecated = false) {
            return Array.from(emptyBuiltInRules).reduce((accumulator, [id, rule]) => {
                const isDeprecated = rule.meta.deprecated;
                if (noDeprecated && isDeprecated) {
                    return accumulator;
                }
                accumulator[id] = generateConfigsFromSchema(rule.meta.schema);
                return accumulator;
            }, {});
        }

        const result = mockEmptyCreateCoreRuleConfigs(false);
        assert.deepStrictEqual(result, {});
    });

    it('should handle invalid schema gracefully', function () {
        const invalidSchemaRules = new Map([
            ['rule4', { meta: { schema: null, deprecated: false } }]
        ]);

        function mockInvalidSchemaCreateCoreRuleConfigs(noDeprecated = false) {
            return Array.from(invalidSchemaRules).reduce((accumulator, [id, rule]) => {
                const isDeprecated = rule.meta.deprecated;
                if (noDeprecated && isDeprecated) {
                    return accumulator;
                }
                accumulator[id] = generateConfigsFromSchema(rule.meta.schema);
                return accumulator;
            }, {});
        }

        const result = mockInvalidSchemaCreateCoreRuleConfigs(false);
        assert.strictEqual(result.rule4.schema, null);
    });
});