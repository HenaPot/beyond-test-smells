const commander = require('commander');
const assert = require('assert');
const { describe, it } = require('mocha');

describe('commander.Command.prototype.configureHelp', () => {
  it('should return the command instance when setting configuration', () => {
    const cmd = new commander.Command();
    const configuration = { sortOptions: true };
    const result = cmd.configureHelp(configuration);
    
    assert.strictEqual(result, cmd);
  });

  it('should set the help configuration when provided', () => {
    const cmd = new commander.Command();
    const configuration = { sortSubcommands: true };
    
    cmd.configureHelp(configuration);
    assert.deepStrictEqual(cmd._helpConfiguration, configuration);
  });

  it('should return the current help configuration when no argument is provided', () => {
    const cmd = new commander.Command();
    const defaultConfig = cmd._helpConfiguration;
    
    assert.deepStrictEqual(cmd.configureHelp(), defaultConfig);
  });

  it('should maintain separate configurations for different command instances', () => {
    const cmd1 = new commander.Command();
    const cmd2 = new commander.Command();
    const config1 = { showGlobalOptions: true };
    const config2 = { showGlobalOptions: false };
    
    cmd1.configureHelp(config1);
    cmd2.configureHelp(config2);
    
    assert.notDeepStrictEqual(cmd1._helpConfiguration, cmd2._helpConfiguration);
    assert.deepStrictEqual(cmd1._helpConfiguration, config1);
    assert.deepStrictEqual(cmd2._helpConfiguration, config2);
  });

  it('should overwrite previous configuration when called again', () => {
    const cmd = new commander.Command();
    const initialConfig = { sortOptions: false };
    const updatedConfig = { sortOptions: true };
    
    cmd.configureHelp(initialConfig);
    assert.deepStrictEqual(cmd._helpConfiguration, initialConfig);
    
    cmd.configureHelp(updatedConfig);
    assert.deepStrictEqual(cmd._helpConfiguration, updatedConfig);
  });
});
