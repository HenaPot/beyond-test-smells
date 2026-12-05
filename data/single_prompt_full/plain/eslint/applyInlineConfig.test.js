const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('applyInlineConfig', () => {
    let sourceCode;

    beforeEach(() => {
        // Create a minimal SourceCode instance with necessary methods
        sourceCode = new SourceCode('', {});
        sourceCode.getInlineConfigNodes = () => [];
        sourceCode[caches] = new Map();
        sourceCode[caches].set('vars', new Map());
    });

    it('should return empty configs and problems when no inline config nodes', () => {
        const result = sourceCode.applyInlineConfig();
        
        assert.deepStrictEqual(result, {
            configs: [],
            problems: []
        });
    });

    it('should handle exported variables directive', () => {
        sourceCode.getInlineConfigNodes = () => [{
            type: 'Block',
            value: ' exported foo, bar',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 20 } }
        }];

        const result = sourceCode.applyInlineConfig();
        
        assert.deepStrictEqual(result, {
            configs: [],
            problems: []
        });
        
        const varsCache = sourceCode[caches].get('vars');
        assert.deepStrictEqual(varsCache.get('exportedVariables'), {
            foo: true,
            bar: true
        });
    });

    it('should handle globals directive with valid values', () => {
        sourceCode.getInlineConfigNodes = () => [{
            type: 'Block',
            value: ' globals foo:readonly, bar:writable',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 35 } }
        }];

        const result = sourceCode.applyInlineConfig();
        
        assert.deepStrictEqual(result, {
            configs: [],
            problems: []
        });
        
        const varsCache = sourceCode[caches].get('vars');
        const inlineGlobals = varsCache.get('inlineGlobals');
        assert.strictEqual(inlineGlobals.foo.value, 'readonly');
        assert.strictEqual(inlineGlobals.bar.value, 'writable');
    });

    it('should handle eslint directive with valid JSON config', () => {
        sourceCode.getInlineConfigNodes = () => [{
            type: 'Block',
            value: ' eslint {"rules":{"semi":"error"}}',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 35 } }
        }];

        const result = sourceCode.applyInlineConfig();
        
        assert.deepStrictEqual(result.configs[0].config, {
            rules: { semi: 'error' }
        });
        assert.deepStrictEqual(result.problems, []);
    });

    it('should return problems for invalid globals values', () => {
        sourceCode.getInlineConfigNodes = () => [{
            type: 'Block',
            value: ' globals foo:invalid',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 20 } }
        }];

        const result = sourceCode.applyInlineConfig();
        
        assert.strictEqual(result.problems.length, 1);
        assert.match(result.problems[0].message, /Invalid global value/);
    });

    it('should return problems for invalid eslint config', () => {
        sourceCode.getInlineConfigNodes = () => [{
            type: 'Block',
            value: ' eslint {"rules":{semi:"error"}}', // missing quotes around semi
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 30 } }
        }];

        const result = sourceCode.applyInlineConfig();
        
        assert.strictEqual(result.problems.length, 1);
        assert.match(result.problems[0].message, /Expected/); // JSON parse error
    });

    it('should aggregate multiple directives', () => {
        sourceCode.getInlineConfigNodes = () => [
            {
                type: 'Block',
                value: ' exported foo',
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 15 } }
            },
            {
                type: 'Block',
                value: ' globals bar:readonly',
                loc: { start: { line: 2, column: 0 }, end: { line: 2, column: 20 } }
            },
            {
                type: 'Block',
                value: ' eslint {"rules":{"quotes":["error","double"]}}',
                loc: { start: { line: 3, column: 0 }, end: { line: 3, column: 45 } }
            }
        ];

        const result = sourceCode.applyInlineConfig();
        
        assert.strictEqual(result.configs.length, 1);
        assert.deepStrictEqual(result.configs[0].config, {
            rules: { quotes: ['error', 'double'] }
        });
        assert.strictEqual(result.problems.length, 0);
        
        const varsCache = sourceCode[caches].get('vars');
        assert.deepStrictEqual(varsCache.get('exportedVariables'), { foo: true });
        assert.strictEqual(varsCache.get('inlineGlobals').bar.value, 'readonly');
    });
});

// Mock the caches symbol and commentParser
const caches = Symbol('caches');
const commentParser = {
    parseDirective: (value) => {
        const trimmed = value.trim();
        const spaceIndex = trimmed.indexOf(' ');
        const label = spaceIndex === -1 ? trimmed : trimmed.slice(0, spaceIndex);
        const directiveValue = spaceIndex === -1 ? '' : trimmed.slice(spaceIndex + 1);
        
        return { label, value: directiveValue };
    },
    parseListConfig: (value) => {
        return value.split(',').reduce((acc, item) => {
            const key = item.trim();
            if (key) acc[key] = true;
            return acc;
        }, {});
    },
    parseStringConfig: (value) => {
        return value.split(',').reduce((acc, item) => {
            const [key, val] = item.split(':').map(s => s.trim());
            if (key && val) acc[key] = val;
            return acc;
        }, {});
    },
    parseJSONLikeConfig: (value) => {
        try {
            return { ok: true, config: JSON.parse(value) };
        } catch (err) {
            return { ok: false, error: err };
        }
    }
};

function normalizeConfigGlobal(value) {
    const normalized = value.toLowerCase();
    if (normalized !== 'readonly' && normalized !== 'writable' && normalized !== 'off') {
        throw new Error(`Invalid global value: "${value}"`);
    }
    return normalized;
}
