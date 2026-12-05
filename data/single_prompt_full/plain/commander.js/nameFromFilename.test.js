const assert = require('assert');
const path = require('path');
const commander = require('commander');

describe('commander.Command.prototype.nameFromFilename', function() {
  it('should set the command name from filename without extension', function() {
    const cmd = new commander.Command();
    const testFilename = '/path/to/my-command.js';
    const expectedName = 'my-command';

    const result = cmd.nameFromFilename(testFilename);

    // Verify the name was set correctly
    assert.strictEqual(cmd._name, expectedName);
    // Verify method returns the command instance for chaining
    assert.strictEqual(result, cmd);
  });

  it('should handle filenames with multiple dots', function() {
    const cmd = new commander.Command();
    const testFilename = '/path/to/complex.name.with.dots.js';
    const expectedName = 'complex.name.with.dots';

    cmd.nameFromFilename(testFilename);

    assert.strictEqual(cmd._name, expectedName);
  });

  it('should handle filenames without path', function() {
    const cmd = new commander.Command();
    const testFilename = 'simple.js';
    const expectedName = 'simple';

    cmd.nameFromFilename(testFilename);

    assert.strictEqual(cmd._name, expectedName);
  });

  it('should handle filenames without extension', function() {
    const cmd = new commander.Command();
    const testFilename = '/path/to/binary';
    const expectedName = 'binary';

    cmd.nameFromFilename(testFilename);

    assert.strictEqual(cmd._name, expectedName);
  });

  it('should handle empty filename', function() {
    const cmd = new commander.Command();
    const testFilename = '';
    const expectedName = '';

    cmd.nameFromFilename(testFilename);

    assert.strictEqual(cmd._name, expectedName);
  });
});
