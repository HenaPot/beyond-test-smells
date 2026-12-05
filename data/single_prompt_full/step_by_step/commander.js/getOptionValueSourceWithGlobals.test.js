const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.getOptionValueSourceWithGlobals', () => {
  let parentCommand, childCommand;

  beforeEach(() => {
    // Setup command hierarchy
    parentCommand = new commander.Command('parent');
    childCommand = new commander.Command('child');
    parentCommand.addCommand(childCommand);

    // Reset any option values
    parentCommand._optionValues = {};
    childCommand._optionValues = {};
    parentCommand._optionValueSources = {};
    childCommand._optionValueSources = {};
  });

  it('should return source when option exists in current command only', () => {
    childCommand._optionValueSources.foo = 'config';
    const result = childCommand.getOptionValueSourceWithGlobals('foo');
    assert.strictEqual(result, 'config');
  });

  it('should return source when option exists in parent command only', () => {
    parentCommand._optionValueSources.foo = 'env';
    const result = childCommand.getOptionValueSourceWithGlobals('foo');
    assert.strictEqual(result, 'env');
  });

  it('should return parent source when option exists in both commands', () => {
    childCommand._optionValueSources.foo = 'config';
    parentCommand._optionValueSources.foo = 'cli';
    const result = childCommand.getOptionValueSourceWithGlobals('foo');
    assert.strictEqual(result, 'cli');
  });

  it('should return undefined when option does not exist in any command', () => {
    const result = childCommand.getOptionValueSourceWithGlobals('nonexistent');
    assert.strictEqual(result, undefined);
  });

  it('should return undefined for empty key', () => {
    const result = childCommand.getOptionValueSourceWithGlobals('');
    assert.strictEqual(result, undefined);
  });

  it('should handle when source is falsy but defined', () => {
    childCommand._optionValueSources.foo = '';
    const result = childCommand.getOptionValueSourceWithGlobals('foo');
    assert.strictEqual(result, '');
  });

  it('should check all ancestors in correct order', () => {
    const grandparent = new commander.Command('grandparent');
    parentCommand.parent = grandparent;
    
    grandparent._optionValueSources.foo = 'cli';
    parentCommand._optionValueSources.foo = 'env';
    childCommand._optionValueSources.foo = 'config';

    // Should return grandparent's source as highest precedence
    const result = childCommand.getOptionValueSourceWithGlobals('foo');
    assert.strictEqual(result, 'cli');
  });
});
