const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.subcommandDescription', function() {
  it('should return summary when both summary and description exist', function() {
    const cmd = {
      summary: () => 'test summary',
      description: () => 'test description'
    };
    const help = new Help();
    const result = help.subcommandDescription(cmd);
    assert.strictEqual(result, 'test summary');
  });

  it('should return description when summary is empty', function() {
    const cmd = {
      summary: () => '',
      description: () => 'test description'
    };
    const help = new Help();
    const result = help.subcommandDescription(cmd);
    assert.strictEqual(result, 'test description');
  });

  it('should return description when summary is undefined', function() {
    const cmd = {
      summary: () => undefined,
      description: () => 'test description'
    };
    const help = new Help();
    const result = help.subcommandDescription(cmd);
    assert.strictEqual(result, 'test description');
  });

  it('should return empty string when neither summary nor description exist', function() {
    const cmd = {
      summary: () => '',
      description: () => ''
    };
    const help = new Help();
    const result = help.subcommandDescription(cmd);
    assert.strictEqual(result, '');
  });

  it('should handle undefined command properties gracefully', function() {
    const cmd = {};
    const help = new Help();
    // @ts-ignore - testing bad input
    const result = help.subcommandDescription(cmd);
    assert.strictEqual(result, undefined);
  });

  it('should handle null command gracefully', function() {
    const help = new Help();
    // @ts-ignore - testing bad input
    const result = help.subcommandDescription(null);
    assert.strictEqual(result, undefined);
  });
});
