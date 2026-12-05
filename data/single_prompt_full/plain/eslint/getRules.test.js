const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('eslint.Linter.prototype.getRules', () => {
    let linter;

    beforeEach(() => {
        linter = new Linter();
    });

    it('should throw when eslintrc config is not set', () => {
        // Clear any existing config
        const internalSlots = internalSlotsMap.get(linter);
        internalSlots.lastConfigArray = null;
        internalSlots.ruleMap = new Map();

        assert.throws(
            () => linter.getRules(),
            {
                name: 'Error',
                message: 'This method requires ESLint configuration to be set.'
            }
        );
    });

    it('should return a Map with built-in rules', () => {
        // Set up a basic config with no plugins
        const internalSlots = internalSlotsMap.get(linter);
        internalSlots.lastConfigArray = {
            pluginRules: new Map()
        };
        internalSlots.ruleMap = new Map([
            ['no-var', { meta: { type: 'suggestion' } }],
            ['prefer-const', { meta: { type: 'suggestion' } }]
        ]);

        const rules = linter.getRules();
        assert(rules instanceof Map);
        assert.strictEqual(rules.size, 2);
        assert(rules.has('no-var'));
        assert(rules.has('prefer-const'));
    });

    it('should include plugin rules when present', () => {
        // Set up config with plugin rules
        const internalSlots = internalSlotsMap.get(linter);
        internalSlots.lastConfigArray = {
            pluginRules: new Map([
                ['plugin/rule1', { meta: { type: 'layout' } }],
                ['plugin/rule2', { meta: { type: 'problem' } }]
            ])
        };
        internalSlots.ruleMap = new Map([
            ['no-var', { meta: { type: 'suggestion' } }]
        ]);

        const rules = linter.getRules();
        assert.strictEqual(rules.size, 3);
        assert(rules.has('no-var'));
        assert(rules.has('plugin/rule1'));
        assert(rules.has('plugin/rule2'));
    });

    it('should return an empty Map when no rules are configured', () => {
        // Set up empty config
        const internalSlots = internalSlotsMap.get(linter);
        internalSlots.lastConfigArray = {
            pluginRules: new Map()
        };
        internalSlots.ruleMap = new Map();

        const rules = linter.getRules();
        assert(rules instanceof Map);
        assert.strictEqual(rules.size, 0);
    });
});

// Helper function to access internal slots (since they're not publicly exposed)
const internalSlotsMap = new WeakMap();
const originalInternalSlotsMap = Linter.prototype.getRules.internalSlotsMap;

before(() => {
    // Replace the internal slots map with our test version
    Linter.prototype.getRules.internalSlotsMap = internalSlotsMap;
});

after(() => {
    // Restore the original internal slots map
    Linter.prototype.getRules.internalSlotsMap = originalInternalSlotsMap;
});

function assertEslintrcConfig() {
    const internalSlots = internalSlotsMap.get(this);
    if (!internalSlots?.lastConfigArray && !internalSlots?.ruleMap) {
        throw new Error('This method requires ESLint configuration to be set.');
    }
}
