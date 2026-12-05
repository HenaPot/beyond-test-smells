const assert = require('node:assert');
const commander = require('commander');
const { Option } = commander;

describe('Option.prototype.attributeName', function() {
  it('should convert regular option to camelCase', function() {
    const option = new Option('--foo-bar');
    assert.strictEqual(option.attributeName(), 'fooBar');
  });

  it('should convert negated option by removing no- prefix', function() {
    const option = new Option('--no-foo-bar');
    option.negate = true;
    assert.strictEqual(option.attributeName(), 'fooBar');
  });

  it('should handle simple option name without dashes', function() {
    const option = new Option('--foo');
    assert.strictEqual(option.attributeName(), 'foo');
  });

  it('should handle simple negated option without dashes', function() {
    const option = new Option('--no-foo');
    option.negate = true;
    assert.strictEqual(option.attributeName(), 'foo');
  });

  it('should handle multiple dashes in option name', function() {
    const option = new Option('--foo-bar-baz');
    assert.strictEqual(option.attributeName(), 'fooBarBaz');
  });

  it('should handle multiple dashes in negated option name', function() {
    const option = new Option('--no-foo-bar-baz');
    option.negate = true;
    assert.strictEqual(option.attributeName(), 'fooBarBaz');
  });

  it('should handle empty option name', function() {
    const option = new Option('--');
    assert.strictEqual(option.attributeName(), '');
  });

  it('should not modify name if negate is false', function() {
    const option = new Option('--no-foo');
    option.negate = false;
    assert.strictEqual(option.attributeName(), 'noFoo');
  });
});
