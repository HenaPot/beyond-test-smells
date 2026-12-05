const assert = require('assert');
const commander = require('commander');

describe('Option.prototype.implies', function() {
  let Option;

  before(function() {
    Option = commander.Option.prototype.constructor;
  });

  it('should accept object and set implications', function() {
    const option = new Option('--foo');
    const impliedOptions = { '--bar': 'baz', '--qux': true };
    option.implies(impliedOptions);
    assert.deepStrictEqual(option.implied, impliedOptions);
  });

  it('should convert string to {string: true} object', function() {
    const option = new Option('--foo');
    option.implies('--bar');
    assert.deepStrictEqual(option.implied, { '--bar': true });
  });

  it('should merge with existing implications', function() {
    const option = new Option('--foo');
    option.implies({ '--bar': true });
    option.implies({ '--baz': 'qux' });
    assert.deepStrictEqual(option.implied, { '--bar': true, '--baz': 'qux' });
  });

  it('should overwrite existing implications for same keys', function() {
    const option = new Option('--foo');
    option.implies({ '--bar': 'old' });
    option.implies({ '--bar': 'new' });
    assert.deepStrictEqual(option.implied, { '--bar': 'new' });
  });

  it('should return this for chaining', function() {
    const option = new Option('--foo');
    const returnValue = option.implies({});
    assert.strictEqual(returnValue, option);
  });

  it('should handle empty object input', function() {
    const option = new Option('--foo');
    option.implies({});
    assert.deepStrictEqual(option.implied, {});
  });

  it('should throw for invalid input types', function() {
    const option = new Option('--foo');
    assert.throws(() => option.implies(123), /Invalid implied option/);
    assert.throws(() => option.implies(null), /Invalid implied option/);
    assert.throws(() => option.implies(undefined), /Invalid implied option/);
    assert.throws(() => option.implies([]), /Invalid implied option/);
  });
});
