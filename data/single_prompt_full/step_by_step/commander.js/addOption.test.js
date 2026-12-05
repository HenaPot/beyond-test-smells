const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.addOption', () => {
  let cmd;

  beforeEach(() => {
    cmd = new commander.Command();
  });

  it('should add a simple option with default value', () => {
    const option = new commander.Option('-f, --foo <value>').default('bar');
    cmd.addOption(option);
    assert.strictEqual(cmd.getOptionValue('foo'), 'bar');
  });

  it('should handle negated option (--no-foo) default value', () => {
    const option = new commander.Option('--no-foo');
    cmd.addOption(option);
    assert.strictEqual(cmd.getOptionValue('foo'), true);
  });

  it('should not set default for --no-foo if --foo exists', () => {
    const positiveOption = new commander.Option('--foo');
    const negatedOption = new commander.Option('--no-foo');
    cmd.addOption(positiveOption);
    cmd.addOption(negatedOption);
    assert.strictEqual(cmd.getOptionValue('foo'), undefined);
  });

  it('should process CLI argument via option event', () => {
    const option = new commander.Option('-f, --foo <value>');
    cmd.addOption(option);
    cmd.emit('option:foo', 'cli-value');
    assert.strictEqual(cmd.getOptionValue('foo'), 'cli-value');
  });

  it('should process env var via optionEnv event', () => {
    const option = new commander.Option('--foo <value>').env('FOO_VAR');
    cmd.addOption(option);
    cmd.emit('optionEnv:foo', 'env-value');
    assert.strictEqual(cmd.getOptionValue('foo'), 'env-value');
  });

  it('should use custom parser for values', () => {
    const option = new commander.Option('--port <number>')
      .argParser((value) => parseInt(value, 10));
    cmd.addOption(option);
    cmd.emit('option:port', '8080');
    assert.strictEqual(cmd.getOptionValue('port'), 8080);
  });

  it('should handle variadic option values', () => {
    const option = new commander.Option('--file <files...>');
    cmd.addOption(option);
    cmd.emit('option:file', 'file1');
    cmd.emit('option:file', 'file2');
    assert.deepStrictEqual(cmd.getOptionValue('file'), ['file1', 'file2']);
  });

  it('should handle boolean flag without value', () => {
    const option = new commander.Option('--verbose');
    cmd.addOption(option);
    cmd.emit('option:verbose');
    assert.strictEqual(cmd.getOptionValue('verbose'), true);
  });

  it('should handle optional argument with preset', () => {
    const option = new commander.Option('--optional [value]').preset('default');
    cmd.addOption(option);
    cmd.emit('option:optional');
    assert.strictEqual(cmd.getOptionValue('optional'), 'default');
  });

  it('should return command instance for chaining', () => {
    const option = new commander.Option('--foo');
    const result = cmd.addOption(option);
    assert.strictEqual(result, cmd);
  });

  it('should handle negated option with explicit false default', () => {
    const option = new commander.Option('--no-foo').default(false);
    cmd.addOption(option);
    assert.strictEqual(cmd.getOptionValue('foo'), false);
  });
});
