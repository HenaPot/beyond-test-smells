const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.optionDescription', function() {
  const help = new Help();

  it('should return just description when no extra info', function() {
    const option = { description: 'test description' };
    assert.strictEqual(help.optionDescription(option), 'test description');
  });

  it('should return undefined when no description and no extra info', function() {
    const option = {};
    assert.strictEqual(help.optionDescription(option), undefined);
  });

  it('should include choices when argChoices exists', function() {
    const option = {
      description: 'test',
      argChoices: ['a', 'b']
    };
    assert.strictEqual(help.optionDescription(option), 'test (choices: "a", "b")');
  });

  it('should include default for required options', function() {
    const option = {
      required: true,
      defaultValue: 42
    };
    assert.strictEqual(help.optionDescription(option), '(default: 42)');
  });

  it('should include default for optional options', function() {
    const option = {
      optional: true,
      defaultValue: 'test'
    };
    assert.strictEqual(help.optionDescription(option), '(default: "test")');
  });

  it('should include default for boolean options', function() {
    const option = {
      isBoolean: () => true,
      defaultValue: false
    };
    assert.strictEqual(help.optionDescription(option), '(default: false)');
  });

  it('should use defaultValueDescription when available', function() {
    const option = {
      required: true,
      defaultValue: { complex: 'object' },
      defaultValueDescription: 'complex object'
    };
    assert.strictEqual(help.optionDescription(option), '(default: complex object)');
  });

  it('should include preset for optional options', function() {
    const option = {
      optional: true,
      presetArg: 'preset-value'
    };
    assert.strictEqual(help.optionDescription(option), '(preset: "preset-value")');
  });

  it('should include env var when specified', function() {
    const option = {
      envVar: 'TEST_VAR'
    };
    assert.strictEqual(help.optionDescription(option), '(env: TEST_VAR)');
  });

  it('should combine multiple extra info items', function() {
    const option = {
      description: 'test option',
      argChoices: [1, 2],
      required: true,
      defaultValue: 1,
      envVar: 'TEST_OPT'
    };
    const expected = 'test option (choices: 1, 2, default: 1, env: TEST_OPT)';
    assert.strictEqual(help.optionDescription(option), expected);
  });

  it('should handle no description with multiple extra info', function() {
    const option = {
      argChoices: ['x'],
      envVar: 'X_VAR',
      defaultValue: 'x'
    };
    const expected = '(choices: "x", default: "x", env: X_VAR)';
    assert.strictEqual(help.optionDescription(option), expected);
  });

  it('should not include default for non-boolean option when not required/optional', function() {
    const option = {
      defaultValue: 'test'
    };
    assert.strictEqual(help.optionDescription(option), undefined);
  });
});
