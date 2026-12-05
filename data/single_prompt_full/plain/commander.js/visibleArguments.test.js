const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.visibleArguments', function() {
  let Help;
  let help;

  before(function() {
    Help = commander.Help.prototype.constructor;
    help = new Help();
  });

  it('should return empty array when no arguments have descriptions', function() {
    const cmd = new commander.Command();
    cmd.argument('<input>');
    cmd.argument('[output]');

    const result = help.visibleArguments(cmd);
    assert.deepStrictEqual(result, []);
  });

  it('should return all arguments when at least one has a description', function() {
    const cmd = new commander.Command();
    cmd.argument('<input>', 'input file');
    cmd.argument('[output]');

    const result = help.visibleArguments(cmd);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].description, 'input file');
    assert.strictEqual(result[1].description, '');
  });

  it('should apply _argsDescription for arguments without descriptions', function() {
    const cmd = new commander.Command();
    cmd.argument('<input>');
    cmd.argument('[output]');
    cmd._argsDescription = {
      input: 'input file',
      output: 'output file'
    };

    const result = help.visibleArguments(cmd);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].description, 'input file');
    assert.strictEqual(result[1].description, 'output file');
  });

  it('should not overwrite existing descriptions with _argsDescription', function() {
    const cmd = new commander.Command();
    cmd.argument('<input>', 'original description');
    cmd._argsDescription = {
      input: 'new description'
    };

    const result = help.visibleArguments(cmd);
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].description, 'original description');
  });

  it('should return empty array when no arguments exist', function() {
    const cmd = new commander.Command();
    const result = help.visibleArguments(cmd);
    assert.deepStrictEqual(result, []);
  });

  it('should return all arguments when _argsDescription provides some descriptions', function() {
    const cmd = new commander.Command();
    cmd.argument('<input>');
    cmd.argument('[output]');
    cmd._argsDescription = {
      input: 'input file'
    };

    const result = help.visibleArguments(cmd);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].description, 'input file');
    assert.strictEqual(result[1].description, '');
  });
});
