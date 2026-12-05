const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.hasFlag', () => {
  let linter;

  beforeEach(() => {
    linter = new Linter();
  });

  it('should return true when the flag exists', () => {
    // Setup test flag
    const internalSlots = internalSlotsMap.get(linter);
    internalSlots.flags = ['test-flag', 'another-flag'];
    
    assert.strictEqual(linter.hasFlag('test-flag'), true);
  });

  it('should return false when the flag does not exist', () => {
    // Setup test flags
    const internalSlots = internalSlotsMap.get(linter);
    internalSlots.flags = ['some-flag', 'another-flag'];
    
    assert.strictEqual(linter.hasFlag('non-existent-flag'), false);
  });

  it('should return false when flags array is empty', () => {
    // Setup empty flags array
    const internalSlots = internalSlotsMap.get(linter);
    internalSlots.flags = [];
    
    assert.strictEqual(linter.hasFlag('any-flag'), false);
  });

  it('should be case-sensitive when checking flags', () => {
    // Setup test flag
    const internalSlots = internalSlotsMap.get(linter);
    internalSlots.flags = ['Test-Flag'];
    
    assert.strictEqual(linter.hasFlag('test-flag'), false);
    assert.strictEqual(linter.hasFlag('Test-Flag'), true);
  });
});

// Helper to access internal slots map (this is implementation-specific)
// Note: This might need adjustment based on actual ESLint version's internal implementation
const internalSlotsMap = new WeakMap();
for (const linter of [new Linter()]) {
  internalSlotsMap.set(linter, { flags: [] });
}
