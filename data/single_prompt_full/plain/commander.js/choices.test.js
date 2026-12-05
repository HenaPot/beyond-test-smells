const assert = require('assert');
const commander = require('commander');
const { InvalidArgumentError } = commander;

describe('Option.prototype.choices', function() {
  let option;

  beforeEach(function() {
    option = new commander.Option('-f, --fruit <type>');
  });

  it('should store the choices when provided', function() {
    const choices = ['apple', 'banana', 'orange'];
    option.choices(choices);
    assert.deepStrictEqual(option.argChoices, choices);
  });

  it('should make a copy of the choices array', function() {
    const choices = ['apple', 'banana'];
    option.choices(choices);
    choices.push('orange');
    assert.deepStrictEqual(option.argChoices, ['apple', 'banana']);
  });

  it('should accept valid choice', function() {
    option.choices(['apple', 'banana']);
    const result = option.parseArg('apple', undefined);
    assert.strictEqual(result, 'apple');
  });

  it('should throw InvalidArgumentError for invalid choice', function() {
    option.choices(['apple', 'banana']);
    assert.throws(
      () => option.parseArg('pear', undefined),
      InvalidArgumentError,
      'Allowed choices are apple, banana.'
    );
  });

  it('should work with variadic option', function() {
    option.variadic = true;
    option.choices(['apple', 'banana']);
    const previous = [];
    const result = option.parseArg('apple', previous);
    assert.deepStrictEqual(result, ['apple']);
  });

  it('should allow chaining', function() {
    const returnValue = option.choices(['apple', 'banana']);
    assert.strictEqual(returnValue, option);
  });

  it('should handle empty choices array', function() {
    option.choices([]);
    assert.throws(
      () => option.parseArg('apple', undefined),
      InvalidArgumentError,
      'Allowed choices are .'
    );
  });
});
