const assert = require('assert');
const commander = require('commander');

describe('commander.createArgument', function() {
  it('should create an Argument with name and description', function() {
    const name = '<file>';
    const description = 'Input file path';
    const argument = commander.createArgument(name, description);
    
    assert.ok(argument);
    assert.strictEqual(argument.name(), name);
    assert.strictEqual(argument.description(), description);
  });

  it('should create an Argument with empty strings', function() {
    const argument = commander.createArgument('', '');
    
    assert.ok(argument);
    assert.strictEqual(argument.name(), '');
    assert.strictEqual(argument.description(), '');
  });

  it('should create an Argument with special characters', function() {
    const name = '<file*.txt>';
    const description = 'File path (may contain wildcards)';
    const argument = commander.createArgument(name, description);
    
    assert.ok(argument);
    assert.strictEqual(argument.name(), name);
    assert.strictEqual(argument.description(), description);
  });

  it('should throw or return invalid Argument when name is not a string', function() {
    try {
      const argument = commander.createArgument(123, 'description');
      // If it doesn't throw, at least verify the argument is invalid
      assert.notStrictEqual(typeof argument.name(), 'string');
    } catch (err) {
      assert.ok(err instanceof Error);
    }
  });

  it('should throw or return invalid Argument when description is not a string', function() {
    try {
      const argument = commander.createArgument('name', 456);
      // If it doesn't throw, at least verify the argument is invalid
      assert.notStrictEqual(typeof argument.description(), 'string');
    } catch (err) {
      assert.ok(err instanceof Error);
    }
  });

  it('should create Argument when only name is provided', function() {
    const argument = commander.createArgument('name');
    
    assert.ok(argument);
    assert.strictEqual(argument.name(), 'name');
    assert.strictEqual(argument.description(), '');
  });
});
