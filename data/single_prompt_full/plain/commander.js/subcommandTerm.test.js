const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.subcommandTerm', function() {
  let Help;
  let help;

  before(function() {
    Help = commander.Help.prototype;
    help = new commander.Help();
  });

  it('should return just command name when no aliases, options, or arguments', function() {
    const cmd = new commander.Command('test');
    assert.strictEqual(help.subcommandTerm(cmd), 'test');
  });

  it('should include alias when present', function() {
    const cmd = new commander.Command('test');
    cmd.alias('t');
    assert.strictEqual(help.subcommandTerm(cmd), 'test|t');
  });

  it('should include [options] when command has options', function() {
    const cmd = new commander.Command('test');
    cmd.option('-d, --debug', 'debug mode');
    assert.strictEqual(help.subcommandTerm(cmd), 'test [options]');
  });

  it('should include argument when present', function() {
    const cmd = new commander.Command('test');
    cmd.argument('<file>', 'file to process');
    assert.strictEqual(help.subcommandTerm(cmd), 'test <file>');
  });

  it('should combine all components when present', function() {
    const cmd = new commander.Command('test');
    cmd.alias('t');
    cmd.option('-d, --debug', 'debug mode');
    cmd.argument('<file>', 'file to process');
    assert.strictEqual(help.subcommandTerm(cmd), 'test|t [options] <file>');
  });

  it('should handle multiple arguments', function() {
    const cmd = new commander.Command('test');
    cmd.argument('<file>', 'file to process');
    cmd.argument('[output]', 'output file');
    assert.strictEqual(help.subcommandTerm(cmd), 'test <file> [output]');
  });

  it('should not include [options] when only help option exists', function() {
    const cmd = new commander.Command('test');
    cmd.helpOption('-h, --help', 'display help');
    assert.strictEqual(help.subcommandTerm(cmd), 'test');
  });
});
