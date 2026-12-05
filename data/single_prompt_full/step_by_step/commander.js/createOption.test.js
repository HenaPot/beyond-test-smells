const assert = require('assert');
const commander = require('commander');
const { Option } = commander;

describe('commander.createOption', function() {
  it('should return an Option instance', function() {
    const option = commander.createOption('-f', 'file path');
    assert(option instanceof Option);
  });

  it('should correctly set flags and description', function() {
    const flags = '-f, --file <path>';
    const description = 'input file path';
    const option = commander.createOption(flags, description);
    
    assert.strictEqual(option.flags, flags);
    assert.strictEqual(option.description, description);
  });

  it('should handle single flag format', function() {
    const option = commander.createOption('-f', 'flag');
    assert.strictEqual(option.flags, '-f');
  });

  it('should handle double flag format', function() {
    const option = commander.createOption('--file', 'file flag');
    assert.strictEqual(option.flags, '--file');
  });

  it('should handle combined flags format', function() {
    const option = commander.createOption('-f, --file', 'combined flags');
    assert.strictEqual(option.flags, '-f, --file');
  });

  it('should handle empty description', function() {
    const option = commander.createOption('--flag', '');
    assert.strictEqual(option.description, '');
  });

  it('should throw when flags are missing', function() {
    assert.throws(
      () => commander.createOption(),
      /^Error: option flags must be a string$/
    );
  });

  it('should throw when flags are not a string', function() {
    assert.throws(
      () => commander.createOption(123, 'description'),
      /^Error: option flags must be a string$/
    );
  });

  it('should accept undefined description', function() {
    const option = commander.createOption('--flag');
    assert.strictEqual(option.description, '');
  });

  it('should convert non-string description to string', function() {
    const option = commander.createOption('--flag', 123);
    assert.strictEqual(option.description, '123');
  });
});
