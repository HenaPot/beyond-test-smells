const assert = require('assert');
const commander = require('commander');
const { Help } = commander;

describe('commander.Command.prototype.createHelp', function() {
  it('should return an instance of Help', function() {
    const cmd = new commander.Command();
    const help = cmd.createHelp();
    assert(help instanceof Help);
  });

  it('should include default help properties', function() {
    const cmd = new commander.Command();
    const help = cmd.createHelp();
    // Check some default Help properties exist
    assert.strictEqual(typeof help.helpWidth, 'number');
    assert.strictEqual(typeof help.sortSubcommands, 'boolean');
  });

  it('should merge properties from configureHelp', function() {
    const cmd = new commander.Command();
    const customHelpOption = '--help [verbose]';
    cmd.configureHelp({
      helpOption: customHelpOption
    });
    const help = cmd.createHelp();
    assert.strictEqual(help.helpOption, customHelpOption);
  });

  it('should handle empty configureHelp', function() {
    const cmd = new commander.Command();
    cmd.configureHelp({});
    const help = cmd.createHelp();
    assert(help instanceof Help);
    assert.strictEqual(typeof help.helpWidth, 'number');
  });

  it('should handle undefined configureHelp', function() {
    const cmd = new commander.Command();
    cmd.configureHelp(undefined);
    const help = cmd.createHelp();
    assert(help instanceof Help);
    assert.strictEqual(typeof help.helpWidth, 'number');
  });

  it('should override default properties when configured', function() {
    const cmd = new commander.Command();
    const newWidth = 100;
    cmd.configureHelp({
      helpWidth: newWidth
    });
    const help = cmd.createHelp();
    assert.strictEqual(help.helpWidth, newWidth);
  });

  it('should merge complex nested objects', function() {
    const cmd = new commander.Command();
    const customFormat = {
      usage: '[options] <file>',
      arguments: ' <file> file to process'
    };
    cmd.configureHelp({
      formatHelp: customFormat
    });
    const help = cmd.createHelp();
    assert.deepStrictEqual(help.formatHelp, customFormat);
  });
});
