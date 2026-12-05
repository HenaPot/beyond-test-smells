const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.getFixPassCount', () => {
    it('should return 0 for a new linter instance', () => {
        const linter = new Linter();
        assert.strictEqual(linter.getFixPassCount(), 0);
    });

    it('should return the correct count after fixes are performed', function() {
        // This test requires actually running some fixes to verify
        const linter = new Linter();
        const code = 'var foo = 1;';
        const config = {
            rules: {
                'semi': ['error', 'always'],
                'no-var': ['error']
            },
            parserOptions: { ecmaVersion: 2015 }
        };

        // First run to get fixable problems
        const messages = linter.verifyAndFix(code, config);
        const passCount = linter.getFixPassCount();

        // We expect at least one fix pass for these rules
        assert.strictEqual(typeof passCount, 'number');
        assert(passCount > 0);
    });

    it('should return consistent results when called multiple times', () => {
        const linter = new Linter();
        const firstCall = linter.getFixPassCount();
        const secondCall = linter.getFixPassCount();
        assert.strictEqual(firstCall, secondCall);
    });

    it('should return 0 when internal fixPasses is undefined', () => {
        // This is hard to test directly since fixPasses is internal,
        // but we can verify the nullish coalescing works by checking a new instance
        const linter = new Linter();
        assert.strictEqual(linter.getFixPassCount(), 0);
    });
});
