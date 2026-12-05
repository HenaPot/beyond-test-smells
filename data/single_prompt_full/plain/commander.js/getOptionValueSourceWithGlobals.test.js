const assert = require('node:assert');
const commander = require('commander');

describe('commander.Command.prototype.getOptionValueSourceWithGlobals', function() {
  let rootCommand;
  let parentCommand;
  let childCommand;

  beforeEach(function() {
    // Create command hierarchy
    rootCommand = new commander.Command('root');
    parentCommand = new commander.Command('parent');
    childCommand = new commander.Command('child');

    parentCommand.addCommand(childCommand);
    rootCommand.addCommand(parentCommand);

    // Add options to commands
    rootCommand.option('--root-option <value>', 'root option');
    parentCommand.option('--parent-option <value>', 'parent option');
    childCommand.option('--child-option <value>', 'child option');
  });

  it('should return undefined when option is not set anywhere', function() {
    const result = childCommand.getOptionValueSourceWithGlobals('nonexistent');
    assert.strictEqual(result, undefined);
  });

  it('should return correct source when option only set in child', function() {
    childCommand.setOptionValueWithSource('child-option', 'child-value', 'cli');
    const result = childCommand.getOptionValueSourceWithGlobals('child-option');
    assert.strictEqual(result, 'cli');
  });

  it('should return correct source when option only set in parent', function() {
    parentCommand.setOptionValueWithSource('parent-option', 'parent-value', 'config');
    const result = childCommand.getOptionValueSourceWithGlobals('parent-option');
    assert.strictEqual(result, 'config');
  });

  it('should return correct source when option only set in root', function() {
    rootCommand.setOptionValueWithSource('root-option', 'root-value', 'env');
    const result = childCommand.getOptionValueSourceWithGlobals('root-option');
    assert.strictEqual(result, 'env');
  });

  it('should return child source when option set in multiple levels', function() {
    rootCommand.setOptionValueWithSource('root-option', 'root-value', 'env');
    parentCommand.setOptionValueWithSource('root-option', 'parent-value', 'config');
    childCommand.setOptionValueWithSource('root-option', 'child-value', 'cli');
    
    const result = childCommand.getOptionValueSourceWithGlobals('root-option');
    assert.strictEqual(result, 'cli');
  });

  it('should return parent source when option set in parent and root', function() {
    rootCommand.setOptionValueWithSource('root-option', 'root-value', 'env');
    parentCommand.setOptionValueWithSource('root-option', 'parent-value', 'config');
    
    const result = childCommand.getOptionValueSourceWithGlobals('root-option');
    assert.strictEqual(result, 'config');
  });

  it('should handle when option value is set but source is undefined', function() {
    // Simulate case where value is set but source is undefined
    parentCommand.options.find(opt => opt.long === '--parent-option').value = 'some-value';
    const result = childCommand.getOptionValueSourceWithGlobals('parent-option');
    assert.strictEqual(result, undefined);
  });
});
