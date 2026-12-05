const assert = require('node:assert');
const commander = require('commander');
const { describe, it } = require('mocha');

describe('commander.Command.prototype.createHelp', () => {
  it('should return an instance of Help', () => {
    const cmd = new commander.Command();
    const help = cmd.createHelp();
    assert.ok(help instanceof commander.Help, 'Expected instance of Help');
  });

  it('should apply configuration from configureHelp()', () => {
    const cmd = new commander.Command();
    const testOption = 'testOption';
    
    // Configure help with a custom option
    cmd.configureHelp({
      formatHelp: (cmd, helper) => testOption
    });
    
    const help = cmd.createHelp();
    const result = help.formatHelp(cmd, help);
    
    assert.strictEqual(result, testOption, 'Expected help to use configured formatHelp');
  });

  it('should return a new Help instance each time', () => {
    const cmd = new commander.Command();
    const help1 = cmd.createHelp();
    const help2 = cmd.createHelp();
    
    assert.notStrictEqual(help1, help2, 'Expected different Help instances');
  });

  it('should maintain default behavior when no configuration is set', () => {
    const cmd = new commander.Command('test');
    cmd.option('-f, --flag', 'a flag');
    
    const help = cmd.createHelp();
    const result = help.formatHelp(cmd, help);
    
    assert.ok(typeof result === 'string', 'Expected string output');
    assert.ok(result.includes('Usage: test'), 'Expected usage information');
    assert.ok(result.includes('-f, --flag'), 'Expected option information');
  });
});
