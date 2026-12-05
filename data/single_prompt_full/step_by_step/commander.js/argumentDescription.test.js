const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.argumentDescription', function() {
  const help = new Help();

  it('should return undefined for empty argument', function() {
    const result = help.argumentDescription({});
    assert.strictEqual(result, undefined);
  });

  it('should return just description when no extras', function() {
    const argument = { description: 'test description' };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, 'test description');
  });

  it('should format choices when no description', function() {
    const argument = { argChoices: ['a', 'b'] };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, '(choices: "a", "b")');
  });

  it('should format default value when no description', function() {
    const argument = { defaultValue: 42 };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, '(default: 42)');
  });

  it('should combine choices and default value', function() {
    const argument = { 
      argChoices: [1, 2],
      defaultValue: 1
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, '(choices: 1, 2, default: 1)');
  });

  it('should combine description with choices', function() {
    const argument = {
      description: 'Pick a number',
      argChoices: [1, 2]
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, 'Pick a number (choices: 1, 2)');
  });

  it('should combine all three when present', function() {
    const argument = {
      description: 'Pick a number',
      argChoices: [1, 2],
      defaultValue: 1
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, 'Pick a number (choices: 1, 2, default: 1)');
  });

  it('should use defaultValueDescription when provided', function() {
    const argument = {
      defaultValue: 'complex value',
      defaultValueDescription: 'config file'
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, '(default: config file)');
  });

  it('should handle non-string choices', function() {
    const argument = {
      argChoices: [true, false],
      defaultValue: true
    };
    const result = help.argumentDescription(argument);
    assert.strictEqual(result, '(choices: true, false, default: true)');
  });
});
