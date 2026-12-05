const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;
const { parseForESLint } = require('eslint/lib/linter');

describe('SourceCode.prototype.getDisableDirectives', function() {
    // Helper function to create a SourceCode instance with given text
    function createSourceCode(text) {
        const { ast } = parseForESLint(text, {
            ecmaVersion: 2020,
            sourceType: 'module'
        });
        return new SourceCode(text, ast);
    }

    it('should return cached directives if available', function() {
        const sourceCode = createSourceCode('// eslint-disable no-console\nconsole.log()');
        
        // Manually set cache
        const caches = Object.getOwnPropertySymbols(sourceCode).find(s => s.description === 'caches');
        const cachedValue = { problems: [], directives: ['cached'] };
        sourceCode[caches].set('disableDirectives', cachedValue);
        
        const result = sourceCode.getDisableDirectives();
        assert.deepStrictEqual(result, cachedValue);
    });

    it('should parse eslint-disable directives', function() {
        const sourceCode = createSourceCode('/* eslint-disable no-console */\nconsole.log()');
        const { directives } = sourceCode.getDisableDirectives();
        
        assert.strictEqual(directives.length, 1);
        assert.strictEqual(directives[0].type, 'disable');
        assert.strictEqual(directives[0].value, 'no-console');
    });

    it('should parse eslint-enable directives', function() {
        const sourceCode = createSourceCode('/* eslint-enable no-console */');
        const { directives } = sourceCode.getDisableDirectives();
        
        assert.strictEqual(directives.length, 1);
        assert.strictEqual(directives[0].type, 'enable');
        assert.strictEqual(directives[0].value, 'no-console');
    });

    it('should parse eslint-disable-line directives', function() {
        const sourceCode = createSourceCode('console.log() // eslint-disable-line no-console');
        const { directives } = sourceCode.getDisableDirectives();
        
        assert.strictEqual(directives.length, 1);
        assert.strictEqual(directives[0].type, 'disable-line');
        assert.strictEqual(directives[0].value, 'no-console');
    });

    it('should parse eslint-disable-next-line directives', function() {
        const sourceCode = createSourceCode('// eslint-disable-next-line no-console\nconsole.log()');
        const { directives } = sourceCode.getDisableDirectives();
        
        assert.strictEqual(directives.length, 1);
        assert.strictEqual(directives[0].type, 'disable-next-line');
        assert.strictEqual(directives[0].value, 'no-console');
    });

    it('should ignore unsupported line comment directives', function() {
        const sourceCode = createSourceCode('// eslint-disable no-console\nconsole.log()');
        const { directives } = sourceCode.getDisableDirectives();
        
        assert.strictEqual(directives.length, 0);
    });

    it('should report problems for multi-line eslint-disable-line comments', function() {
        const sourceCode = createSourceCode('/* eslint-disable-line \n no-console */\nconsole.log()');
        const { problems } = sourceCode.getDisableDirectives();
        
        assert.strictEqual(problems.length, 1);
        assert.strictEqual(problems[0].message, 'eslint-disable-line comment should not span multiple lines.');
    });

    it('should handle justification text', function() {
        const sourceCode = createSourceCode('/* eslint-disable no-console -- justification */');
        const { directives } = sourceCode.getDisableDirectives();
        
        assert.strictEqual(directives.length, 1);
        assert.strictEqual(directives[0].justification, 'justification');
    });

    it('should return empty result when no directives exist', function() {
        const sourceCode = createSourceCode('console.log()');
        const result = sourceCode.getDisableDirectives();
        
        assert.deepStrictEqual(result, {
            problems: [],
            directives: []
        });
    });
});
