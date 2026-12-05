const assert = require('assert');
const commander = require('commander');

describe('Option.prototype.conflicts', function() {
  let option;

  beforeEach(function() {
    option = new commander.Option('-f, --foo');
    option.conflictsWith = []; // Reset before each test
  });

  it('should add single string to conflictsWith', function() {
    const result = option.conflicts('bar');
    assert.deepStrictEqual(option.conflictsWith, ['bar']);
    assert.strictEqual(result, option);
  });

  it('should add array of names to conflictsWith', function() {
    option.conflicts(['bar', 'baz']);
    assert.deepStrictEqual(option.conflictsWith, ['bar', 'baz']);
  });

  it('should accumulate names across multiple calls', function() {
    option.conflicts('bar');
    option.conflicts('baz');
    assert.deepStrictEqual(option.conflictsWith, ['bar', 'baz']);
  });

  it('should handle empty string input', function() {
    option.conflicts('');
    assert.deepStrictEqual(option.conflictsWith, ['']);
  });

  it('should handle empty array input', function() {
    option.conflicts([]);
    assert.deepStrictEqual(option.conflictsWith, []);
  });

  it('should handle undefined input by doing nothing', function() {
    option.conflicts(undefined);
    assert.deepStrictEqual(option.conflictsWith, []);
  });

  it('should handle null input by adding null to array', function() {
    option.conflicts(null);
    assert.deepStrictEqual(option.conflictsWith, [null]);
  });

  it('should handle non-string values', function() {
    option.conflicts(123);
    assert.deepStrictEqual(option.conflictsWith, [123]);
  });

  it('should maintain existing conflicts', function() {
    option.conflictsWith = ['existing'];
    option.conflicts('new');
    assert.deepStrictEqual(option.conflictsWith, ['existing', 'new']);
  });
});
