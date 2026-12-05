const assert = require('assert');
const path = require('path');
const commander = require('commander');

describe('Command.prototype.nameFromFilename', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should return the command instance for chaining', function() {
    const result = command.nameFromFilename('app.js');
    assert.strictEqual(result, command);
  });

  it('should set _name to filename without extension', function() {
    command.nameFromFilename('app.js');
    assert.strictEqual(command._name, 'app');
  });

  it('should handle filenames with multiple extensions', function() {
    command.nameFromFilename('archive.tar.gz');
    assert.strictEqual(command._name, 'archive.tar');
  });

  it('should handle filenames without extensions', function() {
    command.nameFromFilename('Makefile');
    assert.strictEqual(command._name, 'Makefile');
  });

  it('should handle dotfiles', function() {
    command.nameFromFilename('.env');
    assert.strictEqual(command._name, '.env');
  });

  it('should handle empty string', function() {
    command.nameFromFilename('');
    assert.strictEqual(command._name, '');
  });

  it('should handle paths and only take basename', function() {
    command.nameFromFilename('/path/to/app.js');
    assert.strictEqual(command._name, 'app');
  });

  it('should handle Windows paths', function() {
    command.nameFromFilename('C:\\path\\to\\app.js');
    assert.strictEqual(command._name, 'app');
  });

  it('should throw on non-string input', function() {
    assert.throws(() => command.nameFromFilename(null), TypeError);
    assert.throws(() => command.nameFromFilename(123), TypeError);
    assert.throws(() => command.nameFromFilename({}), TypeError);
  });
});
