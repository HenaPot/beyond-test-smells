const assert = require('node:assert');
const commander = require('commander');
const { Argument } = commander;

describe('commander.createArgument', () => {
  it('should return an instance of Argument', () => {
    const result = commander.createArgument('--test', 'test argument');
    assert.ok(result instanceof Argument);
  });

  it('should create an Argument with the correct name', () => {
    const name = '--test-arg';
    const result = commander.createArgument(name, 'test argument');
    assert.strictEqual(result.name(), name);
  });

  it('should create an Argument with the correct description', () => {
    const description = 'This is a test argument';
    const result = commander.createArgument('--test', description);
    assert.strictEqual(result.description, description);
  });

  it('should handle empty description', () => {
    const result = commander.createArgument('--test');
    assert.strictEqual(result.description, '');
  });

  it('should throw when name is not provided', () => {
    assert.throws(() => {
      commander.createArgument();
    }, {
      name: 'TypeError',
      message: /argument name/
    });
  });

  it('should handle name and description with special characters', () => {
    const name = '--test-arg-123';
    const description = 'Test argument with numbers 123 and symbols !@#';
    const result = commander.createArgument(name, description);
    assert.strictEqual(result.name(), name);
    assert.strictEqual(result.description, description);
  });
});
