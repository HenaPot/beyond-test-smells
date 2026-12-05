const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.subcommandDescription', function() {
  let Help;

  beforeEach(function() {
    Help = new commander.Help();
  });

  it('should return summary when command has summary', function() {
    const cmd = new commander.Command('test');
    cmd.summary('test summary').description('test description');
    const result = Help.subcommandDescription(cmd);
    assert.strictEqual(result, 'test summary');
  });

  it('should return description when command has no summary', function() {
    const cmd = new commander.Command('test');
    cmd.description('test description');
    const result = Help.subcommandDescription(cmd);
    assert.strictEqual(result, 'test description');
  });

  it('should return empty string when command has neither summary nor description', function() {
    const cmd = new commander.Command('test');
    const result = Help.subcommandDescription(cmd);
    assert.strictEqual(result, '');
  });

  it('should return empty string for undefined command', function() {
    const result = Help.subcommandDescription(undefined);
    assert.strictEqual(result, '');
  });

  it('should return empty string for null command', function() {
    const result = Help.subcommandDescription(null);
    assert.strictEqual(result, '');
  });
});
