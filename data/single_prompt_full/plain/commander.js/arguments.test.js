const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.arguments', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should add single argument', function() {
    command.arguments('<name>');
    assert.strictEqual(command._args.length, 1);
    assert.strictEqual(command._args[0].name(), 'name');
    assert.strictEqual(command._args[0].required, true);
  });

  it('should add multiple space-separated arguments', function() {
    command.arguments('<first> <second>');
    assert.strictEqual(command._args.length, 2);
    assert.strictEqual(command._args[0].name(), 'first');
    assert.strictEqual(command._args[1].name(), 'second');
  });

  it('should trim whitespace around arguments', function() {
    command.arguments('  <first>   <second>  ');
    assert.strictEqual(command._args.length, 2);
    assert.strictEqual(command._args[0].name(), 'first');
    assert.strictEqual(command._args[1].name(), 'second');
  });

  it('should handle multiple spaces between arguments', function() {
    command.arguments('<first>    <second>');
    assert.strictEqual(command._args.length, 2);
    assert.strictEqual(command._args[0].name(), 'first');
    assert.strictEqual(command._args[1].name(), 'second');
  });

  it('should handle optional arguments', function() {
    command.arguments('[optional]');
    assert.strictEqual(command._args.length, 1);
    assert.strictEqual(command._args[0].name(), 'optional');
    assert.strictEqual(command._args[0].required, false);
  });

  it('should return the command instance for chaining', function() {
    const result = command.arguments('<test>');
    assert.strictEqual(result, command);
  });

  it('should handle empty string (no arguments)', function() {
    command.arguments('');
    assert.strictEqual(command._args.length, 0);
  });

  it('should handle string with only spaces (no arguments)', function() {
    command.arguments('   ');
    assert.strictEqual(command._args.length, 0);
  });
});
