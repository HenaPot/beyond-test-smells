const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.summary', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command();
  });

  it('should return undefined when summary is not set', () => {
    assert.strictEqual(command.summary(), undefined);
  });

  it('should return the set summary when called with no arguments', () => {
    const testSummary = 'test summary';
    command._summary = testSummary;
    assert.strictEqual(command.summary(), testSummary);
  });

  it('should set the summary when called with a string argument', () => {
    const testSummary = 'new summary';
    command.summary(testSummary);
    assert.strictEqual(command._summary, testSummary);
  });

  it('should return the command instance when setting summary', () => {
    const testSummary = 'chainable';
    const returnValue = command.summary(testSummary);
    assert.strictEqual(returnValue, command);
  });

  it('should handle empty string as summary', () => {
    command.summary('');
    assert.strictEqual(command._summary, '');
    assert.strictEqual(command.summary(), '');
  });

  it('should not throw when called with non-string values', () => {
    assert.doesNotThrow(() => {
      command.summary(null);
      command.summary(123);
      command.summary({});
    });
    // Note: While it doesn't throw, the behavior of these cases isn't specified
    // This test just verifies it doesn't crash
  });
});
