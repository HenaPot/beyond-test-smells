const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('eslint.Linter.prototype.defineParser', () => {
  let linter;

  beforeEach(() => {
    linter = new Linter();
  });

  it('should add a parser to the internal parser map', () => {
    const parserId = 'test-parser';
    const parserModule = { parse: () => {} };

    linter.defineParser(parserId, parserModule);

    // Verify the parser was added to the internal map
    const internalSlots = internalSlotsMap.get(linter);
    assert.strictEqual(internalSlots.parserMap.get(parserId), parserModule);
  });

  it('should throw when called on a flat config Linter', () => {
    // Create a Linter instance with flat config (not eslintrc)
    const flatConfigLinter = new Linter({ configType: 'flat' });

    assert.throws(
      () => flatConfigLinter.defineParser('test', {}),
      /This method can't be used with flat config/
    );
  });

  it('should overwrite existing parser with same id', () => {
    const parserId = 'duplicate-parser';
    const firstParser = { parse: () => {} };
    const secondParser = { parse: () => {} };

    linter.defineParser(parserId, firstParser);
    linter.defineParser(parserId, secondParser);

    const internalSlots = internalSlotsMap.get(linter);
    assert.strictEqual(internalSlots.parserMap.get(parserId), secondParser);
  });

  // Helper to access internal slots (this is normally private)
  const internalSlotsMap = new WeakMap();
  const originalLinter = new Linter();
  internalSlotsMap.set(originalLinter, { parserMap: new Map() });
});
