const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;
const linter = new Linter();

describe('Linter.prototype.verifyAndFix', () => {
    it('should fix fixable errors', () => {
        const code = 'var foo = "bar";';
        const config = { rules: { 'no-var': 'error' } };
        const result = linter.verifyAndFix(code, config);

        assert.strictEqual(result.fixed, true);
        assert.strictEqual(result.output, 'let foo = "bar";');
        assert.ok(result.messages.length === 0);
    });

    it('should not fix unfixable errors', () => {
        const code = 'console.log("hello")';
        const config = { rules: { 'no-console': 'error' } };
        const result = linter.verifyAndFix(code, config);

        assert.strictEqual(result.fixed, false);
        assert.strictEqual(result.output, code);
        assert.ok(result.messages.length > 0);
    });

    it('should stop on fatal errors', () => {
        const code = 'const foo = ;';
        const config = { rules: {} };
        const result = linter.verifyAndFix(code, config);

        assert.strictEqual(result.fixed, false);
        assert.strictEqual(result.output, '');
        assert.ok(result.messages.length === 1);
        assert.strictEqual(result.messages[0].fatal, true);
    });

    it('should detect circular fixes', () => {
        // Mock SourceCodeFixer to simulate circular fixes
        const originalApplyFixes = Linter.prototype.verifyAndFix.getSourceCodeFixer().applyFixes;
        let callCount = 0;
        
        Linter.prototype.verifyAndFix.getSourceCodeFixer().applyFixes = (text) => {
            callCount++;
            return {
                fixed: true,
                output: callCount % 2 === 1 ? 'let foo = "bar";' : 'var foo = "bar";',
                messages: []
            };
        };

        const code = 'var foo = "bar";';
        const config = { rules: {} };
        const result = linter.verifyAndFix(code, config);

        // Restore original
        Linter.prototype.verifyAndFix.getSourceCodeFixer().applyFixes = originalApplyFixes;

        assert.strictEqual(result.fixed, true);
        assert.ok(callCount > 1);
    });

    it('should respect options.fix = false', () => {
        const code = 'var foo = "bar";';
        const config = { rules: { 'no-var': 'error' } };
        const result = linter.verifyAndFix(code, config, { fix: false });

        assert.strictEqual(result.fixed, false);
        assert.strictEqual(result.output, code);
        assert.ok(result.messages.length > 0);
    });

    it('should collect stats when options.stats is true', () => {
        const code = 'var foo = "bar";';
        const config = { rules: { 'no-var': 'error' } };
        const result = linter.verifyAndFix(code, config, { stats: true });

        assert.strictEqual(result.fixed, true);
        const slots = eslint.linter.internalSlotsMap.get(linter);
        assert.ok(slots.times);
        assert.ok(slots.fixPasses > 0);
    });

    it('should handle empty input', () => {
        const code = '';
        const config = { rules: {} };
        const result = linter.verifyAndFix(code, config);

        assert.strictEqual(result.fixed, false);
        assert.strictEqual(result.output, '');
        assert.ok(Array.isArray(result.messages));
    });
});
