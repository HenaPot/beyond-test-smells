const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.addOption', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should register an option and set default values', function() {
    const option = new commander.Option('--foo <value>').default('bar');
    command.addOption(option);

    assert.strictEqual(command.getOptionValue('foo'), 'bar');
  });

  it('should handle negated options with default true when no positive option exists', function() {
    const option = new commander.Option('--no-foo');
    command.addOption(option);

    assert.strictEqual(command.getOptionValue('foo'), true);
  });

  it('should not override positive option default with negated option default', function() {
    const positiveOption = new commander.Option('--foo').default(false);
    const negatedOption = new commander.Option('--no-foo');
    command.addOption(positiveOption);
    command.addOption(negatedOption);

    assert.strictEqual(command.getOptionValue('foo'), false);
  });

  it('should handle optional arguments with preset values', function() {
    const option = new commander.Option('--foo [value]').preset('presetValue');
    command.addOption(option);

    // Simulate option being used without value
    command.emit('option:foo', null);
    assert.strictEqual(command.getOptionValue('foo'), 'presetValue');
  });

  it('should handle custom parseArg functions', function() {
    const parseArg = (value) => parseInt(value) * 2;
    const option = new commander.Option('--number <value>').argParser(parseArg);
    command.addOption(option);

    command.emit('option:number', '5');
    assert.strictEqual(command.getOptionValue('number'), 10);
  });

  it('should handle variadic options by concatenating values', function() {
    const option = new commander.Option('--file <files...>');
    command.addOption(option);

    command.emit('option:file', 'file1');
    command.emit('option:file', 'file2');
    assert.deepStrictEqual(command.getOptionValue('file'), ['file1', 'file2']);
  });

  it('should handle boolean flags', function() {
    const option = new commander.Option('--enable');
    command.addOption(option);

    command.emit('option:enable', undefined);
    assert.strictEqual(command.getOptionValue('enable'), true);
  });

  it('should handle negated boolean flags', function() {
    const option = new commander.Option('--no-disable');
    command.addOption(option);

    command.emit('option:disable', undefined);
    assert.strictEqual(command.getOptionValue('disable'), false);
  });

  it('should handle environment variables', function() {
    const option = new commander.Option('--port <number>').env('PORT');
    command.addOption(option);

    command.emit('optionEnv:port', '8080');
    assert.strictEqual(command.getOptionValue('port'), '8080');
  });

  it('should return the command instance for chaining', function() {
    const option = new commander.Option('--test');
    const result = command.addOption(option);
    assert.strictEqual(result, command);
  });
});
