const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;
const internalSlotsMap = new WeakMap();

describe('Linter.prototype.getSourceCode', function() {
    let linter;

    beforeEach(function() {
        linter = new Linter();
    });

    it('should return undefined when no source code was processed', function() {
        const result = linter.getSourceCode();
        assert.strictEqual(result, undefined);
    });

    it('should return the last processed source code', function() {
        // Process some code to set lastSourceCode
        const code = 'const x = 1;';
        const config = { rules: {} };
        linter.verify(code, config);

        const result = linter.getSourceCode();
        assert.ok(result);
        assert.strictEqual(typeof result, 'object');
        assert.strictEqual(result.text, code);
    });

    it('should return the same reference that was stored', function() {
        const code = 'const x = 1;';
        const config = { rules: {} };
        linter.verify(code, config);

        // Get the internal slots to verify the reference
        const internalSlots = internalSlotsMap.get(linter);
        const expectedSourceCode = internalSlots.lastSourceCode;

        const result = linter.getSourceCode();
        assert.strictEqual(result, expectedSourceCode);
    });

    it('should return the most recent source code after multiple verifies', function() {
        const code1 = 'const x = 1;';
        const code2 = 'const y = 2;';
        const config = { rules: {} };

        linter.verify(code1, config);
        const firstResult = linter.getSourceCode();
        assert.strictEqual(firstResult.text, code1);

        linter.verify(code2, config);
        const secondResult = linter.getSourceCode();
        assert.strictEqual(secondResult.text, code2);
    });
});
