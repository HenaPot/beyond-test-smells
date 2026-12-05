const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('eslint.Linter.prototype.verify', function() {
    let Linter;
    let linter;

    before(function() {
        Linter = eslint.Linter;
        linter = new Linter();
    });

    describe('Basic functionality', function() {
        it('should lint code with simple config', function() {
            const code = 'var foo = 1;';
            const config = { rules: { 'no-var': 'error' } };
            const results = linter.verify(code, config);

            assert(Array.isArray(results));
            assert.strictEqual(results.length, 1);
            assert.strictEqual(results[0].ruleId, 'no-var');
            assert.strictEqual(results[0].severity, 2);
        });

        it('should accept SourceCode object', function() {
            const code = new SourceCode('var foo = 1;', {
                type: 'Program',
                body: [],
                range: [0, 11],
                loc: {
                    start: { line: 1, column: 0 },
                    end: { line: 1, column: 11 }
                }
            });
            const config = { rules: { 'no-var': 'error' } };
            const results = linter.verify(code, config);

            assert(Array.isArray(results));
            assert.strictEqual(results.length, 1);
        });

        it('should handle empty code', function() {
            const results = linter.verify('', { rules: {} });
            assert(Array.isArray(results));
            assert.strictEqual(results.length, 0);
        });
    });

    describe('Configuration handling', function() {
        it('should work with ConfigArray', function() {
            const ConfigArray = require('eslint/lib/cli-engine/config-array');
            const configArray = new ConfigArray({
                rules: { 'no-var': 'error' }
            });
            const results = linter.verify('var foo = 1;', configArray);
            assert.strictEqual(results[0].ruleId, 'no-var');
        });

        it('should work with filename option as string', function() {
            const results = linter.verify(
                'var foo = 1;',
                { rules: { 'no-var': 'error' } },
                'test.js'
            );
            assert.strictEqual(results[0].ruleId, 'no-var');
        });

        it('should work with options object', function() {
            const results = linter.verify(
                'var foo = 1;',
                { rules: { 'no-var': 'error' } },
                { filename: 'test.js' }
            );
            assert.strictEqual(results[0].ruleId, 'no-var');
        });
    });

    describe('Error handling', function() {
        it('should throw for invalid config', function() {
            assert.throws(() => {
                linter.verify('var foo = 1;', { rules: { 'non-existent-rule': 'error' } });
            }, /Definition for rule .* was not found/);
        });

        it('should throw for invalid options', function() {
            assert.throws(() => {
                linter.verify('var foo = 1;', { rules: {} }, { invalidOption: true });
            });
        });
    });

    describe('Processor handling', function() {
        it('should work with processors via options', function() {
            const results = linter.verify(
                'var foo = 1;',
                { rules: { 'no-var': 'error' } },
                {
                    preprocess: (text) => [text],
                    postprocess: (messages) => messages[0]
                }
            );
            assert.strictEqual(results[0].ruleId, 'no-var');
        });
    });

    describe('Flat config mode', function() {
        let flatLinter;

        before(function() {
            flatLinter = new Linter({ configType: 'flat' });
        });

        it('should work with flat config array', function() {
            const results = flatLinter.verify(
                'var foo = 1;',
                [{ rules: { 'no-var': 'error' } }]
            );
            assert.strictEqual(results[0].ruleId, 'no-var');
        });

        it('should convert object to FlatConfigArray', function() {
            const results = flatLinter.verify(
                'var foo = 1;',
                { rules: { 'no-var': 'error' } }
            );
            assert.strictEqual(results[0].ruleId, 'no-var');
        });
    });
});
