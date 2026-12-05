const { strict: assert } = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('eslint.Linter.prototype.defineParser', () => {
    let linter;

    beforeEach(() => {
        // Create new linter instance for each test
        linter = new Linter();
        // Configure eslintrc (needed for defineParser to work)
        linter.defineRule('test-rule', {});
    });

    it('should store a valid parser in the internal map', () => {
        const parserId = 'test-parser';
        const parserModule = { parse() {} };

        linter.defineParser(parserId, parserModule);
        
        // Verify parser was stored
        assert.doesNotThrow(() => {
            const result = linter.getParser(parserId);
            assert.strictEqual(result, parserModule);
        });
    });

    it('should throw when parserId is not a string', () => {
        const invalidIds = [null, undefined, 123, {}, []];
        
        invalidIds.forEach(invalidId => {
            assert.throws(
                () => linter.defineParser(invalidId, {}),
                { name: 'TypeError' }
            );
        });
    });

    it('should throw when parserModule is invalid', () => {
        const invalidModules = [null, undefined, 'not-a-parser', 123, []];
        
        invalidModules.forEach(invalidModule => {
            assert.throws(
                () => linter.defineParser('test-parser', invalidModule),
                { name: 'TypeError' }
            );
        });
    });

    it('should overwrite existing parser with same ID', () => {
        const parserId = 'test-parser';
        const firstParser = { parse() {} };
        const secondParser = { parse() {} };

        linter.defineParser(parserId, firstParser);
        linter.defineParser(parserId, secondParser);
        
        const result = linter.getParser(parserId);
        assert.strictEqual(result, secondParser);
    });

    it('should throw when eslintrc is not configured', () => {
        // Create unconfigured linter
        const unconfiguredLinter = new Linter();
        assert.throws(
            () => unconfiguredLinter.defineParser('test', {}),
            /Cannot add parser when eslintrc config is not available/
        );
    });

    it('should accept empty string as parserId', () => {
        const parserModule = { parse() {} };
        
        assert.doesNotThrow(() => {
            linter.defineParser('', parserModule);
            const result = linter.getParser('');
            assert.strictEqual(result, parserModule);
        });
    });
});
