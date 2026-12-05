const assert = require('assert');
const commander = require('commander');
const { Option } = commander;

describe('Option.prototype.attributeName', () => {
  it('should return camelCase version of option name', () => {
    const option = new Option('--foo-bar');
    assert.strictEqual(option.attributeName(), 'fooBar');
  });

  it('should handle single-word option names', () => {
    const option = new Option('--foo');
    assert.strictEqual(option.attributeName(), 'foo');
  });

  it('should handle negated options by removing "no-" prefix', () => {
    const option = new Option('--no-foo-bar');
    option.negate = true;
    assert.strictEqual(option.attributeName(), 'fooBar');
  });

  it('should handle negated single-word options', () => {
    const option = new Option('--no-foo');
    option.negate = true;
    assert.strictEqual(option.attributeName(), 'foo');
  });

  it('should not modify name if negate is false', () => {
    const option = new Option('--no-foo-bar');
    option.negate = false;
    assert.strictEqual(option.attributeName(), 'noFooBar');
  });

  it('should handle hyphenated names with multiple hyphens', () => {
    const option = new Option('--foo-bar-baz');
    assert.strictEqual(option.attributeName(), 'fooBarBaz');
  });
});
