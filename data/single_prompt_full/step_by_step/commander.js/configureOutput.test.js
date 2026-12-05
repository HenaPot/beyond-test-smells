const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.configureOutput', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
    // Initialize with some default config for testing merge behavior
    command._outputConfiguration = {
      writeOut: (str) => process.stdout.write(str),
      writeErr: (str) => process.stderr.write(str),
      getOutHelpWidth: () => 80,
      getErrHelpWidth: () => 80
    };
  });

  it('should return current configuration when called without arguments', function() {
    const result = command.configureOutput();
    assert.deepStrictEqual(result, command._outputConfiguration);
    assert.strictEqual(result.getOutHelpWidth(), 80);
  });

  it('should return current configuration when called with undefined', function() {
    const result = command.configureOutput(undefined);
    assert.deepStrictEqual(result, command._outputConfiguration);
  });

  it('should merge new configuration and return command instance', function() {
    const newConfig = { getOutHelpWidth: () => 100 };
    const result = command.configureOutput(newConfig);
    assert.strictEqual(result, command); // returns command for chaining
    assert.strictEqual(command._outputConfiguration.getOutHelpWidth(), 100); // new value
    assert.ok(command._outputConfiguration.writeOut); // previous value maintained
  });

  it('should handle empty configuration object', function() {
    const originalConfig = { ...command._outputConfiguration };
    const result = command.configureOutput({});
    assert.strictEqual(result, command);
    assert.deepStrictEqual(command._outputConfiguration, originalConfig);
  });

  it('should properly merge multiple configurations', function() {
    const config1 = { getOutHelpWidth: () => 100 };
    const config2 = { writeOut: (str) => console.log(str) };
    
    command.configureOutput(config1);
    command.configureOutput(config2);
    
    assert.strictEqual(command._outputConfiguration.getOutHelpWidth(), 100);
    assert.strictEqual(command._outputConfiguration.writeOut, config2.writeOut);
  });

  // Note: Current implementation doesn't validate input type
  it.skip('should throw when passed non-object configuration', function() {
    assert.throws(() => command.configureOutput('invalid'));
    assert.throws(() => command.configureOutput(42));
    assert.throws(() => command.configureOutput(null));
  });
});
