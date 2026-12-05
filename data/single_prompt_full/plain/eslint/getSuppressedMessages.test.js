const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.getSuppressedMessages', () => {
  let linter;

  beforeEach(() => {
    linter = new Linter();
  });

  it('should return an empty array when no messages have been suppressed', () => {
    const result = linter.getSuppressedMessages();
    assert.deepStrictEqual(result, []);
  });

  it('should return the last suppressed messages', () => {
    // Mock some suppressed messages
    const internalSlots = new WeakMap();
    const linterSlots = { lastSuppressedMessages: ['error1', 'error2'] };
    internalSlots.set(linter, linterSlots);

    // Replace the internalSlotsMap with our mock
    const originalInternalSlotsMap = Linter.prototype.internalSlotsMap;
    Linter.prototype.internalSlotsMap = internalSlots;

    try {
      const result = linter.getSuppressedMessages();
      assert.deepStrictEqual(result, ['error1', 'error2']);
    } finally {
      // Restore the original internalSlotsMap
      Linter.prototype.internalSlotsMap = originalInternalSlotsMap;
    }
  });

  it('should return different messages for different linter instances', () => {
    const linter1 = new Linter();
    const linter2 = new Linter();

    const internalSlots = new WeakMap();
    internalSlots.set(linter1, { lastSuppressedMessages: ['error1'] });
    internalSlots.set(linter2, { lastSuppressedMessages: ['error2'] });

    const originalInternalSlotsMap = Linter.prototype.internalSlotsMap;
    Linter.prototype.internalSlotsMap = internalSlots;

    try {
      assert.deepStrictEqual(linter1.getSuppressedMessages(), ['error1']);
      assert.deepStrictEqual(linter2.getSuppressedMessages(), ['error2']);
    } finally {
      Linter.prototype.internalSlotsMap = originalInternalSlotsMap;
    }
  });
});
