const assert = require('assert');
const eslint = require('eslint');
const { ESLint } = eslint;
const path = require('path');

describe('ESLint.prototype.getRulesMetaForResults', () => {
    let eslintInstance;

    // Setup a basic ESLint instance for testing
    before(() => {
        eslintInstance = new ESLint({
            useEslintrc: false,
            overrideConfig: {
                rules: {
                    'no-unused-vars': 'error',
                    'semi': ['error', 'always']
                }
            }
        });
    });

    it('should return empty object for empty results', async () => {
        const result = eslintInstance.getRulesMetaForResults([]);
        assert.deepStrictEqual(result, {});
    });

    it('should return empty object for results with no messages', async () => {
        const result = eslintInstance.getRulesMetaForResults([{ filePath: 'test.js', messages: [] }]);
        assert.deepStrictEqual(result, {});
    });

    it('should ignore messages without ruleId', async () => {
        const result = eslintInstance.getRulesMetaForResults([
            { 
                filePath: 'test.js',
                messages: [{ ruleId: null }, { ruleId: undefined }, { message: 'test' }] 
            }
        ]);
        assert.deepStrictEqual(result, {});
    });

    it('should return metadata for known rules', async () => {
        const result = eslintInstance.getRulesMetaForResults([
            { 
                filePath: 'test.js',
                messages: [{ ruleId: 'semi' }] 
            }
        ]);
        assert.ok(result.semi);
        assert.strictEqual(typeof result.semi, 'object');
    });

    it('should include suppressed messages', async () => {
        const result = eslintInstance.getRulesMetaForResults([
            { 
                filePath: 'test.js',
                messages: [{ ruleId: 'no-unused-vars' }],
                suppressedMessages: [{ ruleId: 'semi' }] 
            }
        ]);
        assert.ok(result['no-unused-vars']);
        assert.ok(result.semi);
    });

    it('should handle "<text>" filePath', async () => {
        const result = eslintInstance.getRulesMetaForResults([
            { 
                filePath: '<text>',
                messages: [{ ruleId: 'semi' }] 
            }
        ]);
        assert.ok(result.semi);
    });

    it('should throw for extraneous results (invalid file path)', async () => {
        assert.throws(() => {
            eslintInstance.getRulesMetaForResults([
                { 
                    filePath: 'nonexistent.js',
                    messages: [{ ruleId: 'semi' }] 
                }
            ]);
        }, /Results were not generated/);
    });

    it('should ignore unknown rules', async () => {
        const result = eslintInstance.getRulesMetaForResults([
            { 
                filePath: 'test.js',
                messages: [{ ruleId: 'non-existent-rule' }] 
            }
        ]);
        assert.deepStrictEqual(result, {});
    });

    it('should deduplicate same rule from multiple results', async () => {
        const result = eslintInstance.getRulesMetaForResults([
            { 
                filePath: 'test1.js',
                messages: [{ ruleId: 'semi' }] 
            },
            { 
                filePath: 'test2.js',
                messages: [{ ruleId: 'semi' }] 
            }
        ]);
        assert.ok(result.semi);
        assert.strictEqual(Object.keys(result).length, 1);
    });
});
