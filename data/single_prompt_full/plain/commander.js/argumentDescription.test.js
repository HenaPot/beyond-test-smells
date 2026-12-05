const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.argumentDescription', function() {
  let help;

  beforeEach(function() {
    help = new Help();
  });

  it('should return just description when no extra info', function() {
    const argument = { description: 'test description' };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, 'test description');
  });

  it('should return description with choices when choices exist', function() {
    const argument = {
      description: 'test description',
      argChoices: [1, 2, 3]
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, 'test description (choices: 1, 2, 3)');
  });

  it('should return just choices when no description but choices exist', function() {
    const argument = {
      argChoices: ['a', 'b', 'c']
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, '(choices: "a", "b", "c")');
  });

  it('should return description with default value when default exists', function() {
    const argument = {
      description: 'test description',
      defaultValue: 42
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, 'test description (default: 42)');
  });

  it('should use defaultValueDescription when provided', function() {
    const argument = {
      description: 'test description',
      defaultValue: 42,
      defaultValueDescription: 'forty-two'
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, 'test description (default: forty-two)');
  });

  it('should return both choices and default value when both exist', function() {
    const argument = {
      description: 'test description',
      argChoices: ['x', 'y'],
      defaultValue: 'x'
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, 'test description (choices: "x", "y", default: "x")');
  });

  it('should return empty string when no description and no extra info', function() {
    const argument = {};
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, undefined);
  });

  it('should properly handle non-string choices', function() {
    const argument = {
      argChoices: [true, false, null]
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, '(choices: true, false, null)');
  });

  it('should properly handle object default value', function() {
    const argument = {
      defaultValue: { key: 'value' }
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, '(default: {"key":"value"})');
  });
});
