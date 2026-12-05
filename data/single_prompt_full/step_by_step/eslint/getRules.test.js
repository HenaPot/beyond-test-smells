const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.getRules', () => {
    let linter;

    beforeEach(() => {
        linter = new Linter();
    });

    it('should throw when no config is set', () => {
        assert.throws(
            () => linter.getRules(),
            /^Error: Must call ConfigArrayFactory#create\(\) first\.$/
        );
    });

    it('should return core rules when no plugins are configured', () => {
        // Minimal config with no plugins
        linter.defineRule('test-rule', {});
        const config = {
            rules: {
                'test-rule': 'error'
            }
        };
        
        // Need to verify() to populate lastConfigArray
        linter.verify('const x = 1;', config);
        
        const rules = linter.getRules();
        assert(rules instanceof Map);
        assert(rules.has('test-rule'));
    });

    it('should return combined rules when plugins are configured', () => {
        const pluginName = 'test-plugin';
        const ruleName = 'test-plugin-rule';
        
        // Mock plugin with a rule
        const plugin = {
            rules: {
                [ruleName]: {}
            }
        };
        
        const config = {
            plugins: [pluginName],
            rules: {
                [`${pluginName}/${ruleName}`]: 'error'
            }
        };
        
        // Need to register the plugin first
        linter = new Linter({
            cwd: __dirname
        });
        
        // For test purposes, we need to mock require.resolve
        const originalResolve = require.resolve;
        require.resolve = () => plugin;
        
        try {
            linter.verify('const x = 1;', config);
            const rules = linter.getRules();
            
            assert(rules instanceof Map);
            assert(rules.has('no-unused-vars')); // core rule
            assert(rules.has(`${pluginName}/${ruleName}`)); // plugin rule
        } finally {
            // Restore original require.resolve
            require.resolve = originalResolve;
        }
    });

    it('should return the same rules on subsequent calls', () => {
        linter.defineRule('test-rule', {});
        const config = {
            rules: {
                'test-rule': 'error'
            }
        };
        
        linter.verify('const x = 1;', config);
        
        const firstCall = linter.getRules();
        const secondCall = linter.getRules();
        
        assert.strictEqual(firstCall, secondCall);
    });
});
