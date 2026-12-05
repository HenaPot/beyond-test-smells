const commander = require('commander');
const assert = require('assert');
const { describe, it } = require('mocha');

describe('commander.Command.prototype.configureHelp', () => {
  it('should return undefined help configuration by default', () => {
    const cmd = new commander.Command();
    assert.strictEqual(cmd.configureHelp(), undefined);
  });

  it('should return current help configuration when no args provided', () => {
    const cmd = new commander.Command();
    const config = { sortOptions: true };
    cmd.configureHelp(config);
    assert.deepStrictEqual(cmd.configureHelp(), config);
  });

  it('should return current help configuration when undefined is provided', () => {
    const cmd = new commander.Command();
    const config = { showGlobalOptions: true };
    cmd.configureHelp(config);
    assert.deepStrictEqual(cmd.configureHelp(undefined), config);
  });

  it('should set help configuration and return command instance', () => {
    const cmd = new commander.Command();
    const config = { sortSubcommands: false };
    const result = cmd.configureHelp(config);
    assert.strictEqual(result, cmd);
    assert.deepStrictEqual(cmd._helpConfiguration, config);
  });

  it('should accept null as configuration', () => {
    const cmd = new commander.Command();
    cmd.configureHelp(null);
    assert.strictEqual(cmd._helpConfiguration, null);
  });

  it('should accept non-object configuration', () => {
    const cmd = new commander.Command();
    cmd.configureHelp('test');
    assert.strictEqual(cmd._helpConfiguration, 'test');
  });

  it('should allow chaining configuration calls', () => {
    const cmd = new commander.Command();
    const result = cmd
      .configureHelp({ width: 80 })
      .configureHelp({ showGlobalOptions: true });
    assert.strictEqual(result, cmd);
    assert.deepStrictEqual(cmd._helpConfiguration, { showGlobalOptions: true });
  });

  it('should replace previous configuration completely', () => {
    const cmd = new commander.Command();
    cmd.configureHelp({ a: 1, b: 2 });
    cmd.configureHelp({ c: 3 });
    assert.deepStrictEqual(cmd._helpConfiguration, { c: 3 });
  });
});
