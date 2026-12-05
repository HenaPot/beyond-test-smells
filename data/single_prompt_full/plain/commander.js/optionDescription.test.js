const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.optionDescription', function() {
  const Help = commander.Help;
  let help;

  beforeEach(function() {
    help = new Help();
  });

  it('should return just description when no extra info', function() {
    const option = { description: 'Test description' };
    const result = help.optionDescription(option);
    assert.strictEqual(result, 'Test description');
  });

  it('should include choices when argChoices present', function() {
    const option = {
      description: 'Test description',
      argChoices: ['a', 'b', 'c']
    };
    const result = help.optionDescription(option);
    assert.strictEqual(result, 'Test description (choices: "a", "b", "c")');
  });

  it('should include default value when defaultValue present and required', function() {
    const option = {
      description: 'Test description',
      defaultValue: 'default',
      required: true
    };
    const result = help.optionDescription(option);
    assert.strictEqual(result, 'Test description (default: "default")');
  });

  it('should include default value when defaultValue present and optional', function() {
    const option = {
      description: 'Test description',
      defaultValue: 'default',
      optional: true
    };
    const result = help.optionDescription(option);
    assert.strictEqual(result, 'Test description (default: "default")');
  });

  it('should include default value for boolean option', function() {
    const option = {
      description: 'Test description',
      defaultValue: false,
      isBoolean: () => true
    };
    const result = help.optionDescription(option);
    assert.strictEqual(result, 'Test description (default: false)');
  });

  it('should use defaultValueDescription when provided', function() {
    const option = {
      description: 'Test description',
      defaultValue: 'default',
      defaultValueDescription: 'custom default',
      required: true
    };
    const result = help.optionDescription(option);
    assert.strictEqual(result, 'Test description (default: custom default)');
  });

  it('should include preset when presetArg present and optional', function() {
    const option = {
      description: 'Test description',
      presetArg: 'preset',
      optional: true
    };
    const result = help.optionDescription(option);
    assert.strictEqual(result, 'Test description (preset: "preset")');
  });

  it('should include env when envVar present', function() {
    const option = {
      description: 'Test description',
      envVar: 'TEST_ENV'
    };
    const result = help.optionDescription(option);
    assert.strictEqual(result, 'Test description (env: TEST_ENV)');
  });

  it('should combine multiple extra info', function() {
    const option = {
      description: 'Test description',
      argChoices: ['a', 'b'],
      defaultValue: 'default',
      envVar: 'TEST_ENV',
      required: true
    };
    const result = help.optionDescription(option);
    assert.strictEqual(result, 'Test description (choices: "a", "b", default: "default", env: TEST_ENV)');
  });

  it('should return only extra info when no description', function() {
    const option = {
      argChoices: ['a', 'b'],
      defaultValue: 'default',
      required: true
    };
    const result = help.optionDescription(option);
    assert.strictEqual(result, '(choices: "a", "b", default: "default")');
  });
});
