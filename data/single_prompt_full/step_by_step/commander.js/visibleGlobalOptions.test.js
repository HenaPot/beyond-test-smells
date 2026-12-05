const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.visibleGlobalOptions', function() {
  let helpInstance;
  
  beforeEach(function() {
    helpInstance = new Help();
  });

  it('should return empty array when showGlobalOptions is false', function() {
    helpInstance.showGlobalOptions = false;
    const cmd = new commander.Command('test');
    
    const result = helpInstance.visibleGlobalOptions(cmd);
    assert.deepStrictEqual(result, []);
  });

  it('should return empty array when command has no parents', function() {
    helpInstance.showGlobalOptions = true;
    const cmd = new commander.Command('test');
    
    const result = helpInstance.visibleGlobalOptions(cmd);
    assert.deepStrictEqual(result, []);
  });

  it('should return visible options from single parent', function() {
    helpInstance.showGlobalOptions = true;
    const parent = new commander.Command('parent');
    parent.option('--visible');
    parent.option('--hidden', 'desc').hideHelp();
    
    const cmd = new commander.Command('test');
    cmd.parent = parent;
    
    const result = helpInstance.visibleGlobalOptions(cmd);
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].long, '--visible');
  });

  it('should return visible options from multiple parents', function() {
    helpInstance.showGlobalOptions = true;
    const grandparent = new commander.Command('grandparent');
    grandparent.option('--grand-visible');
    
    const parent = new commander.Command('parent');
    parent.option('--parent-visible');
    parent.parent = grandparent;
    
    const cmd = new commander.Command('test');
    cmd.parent = parent;
    
    const result = helpInstance.visibleGlobalOptions(cmd);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].long, '--parent-visible');
    assert.strictEqual(result[1].long, '--grand-visible');
  });

  it('should sort options when sortOptions is true', function() {
    helpInstance.showGlobalOptions = true;
    helpInstance.sortOptions = true;
    // Simple alphabetical compare for testing
    helpInstance.compareOptions = (a, b) => a.long.localeCompare(b.long);
    
    const parent = new commander.Command('parent');
    parent.option('--beta');
    parent.option('--alpha');
    
    const cmd = new commander.Command('test');
    cmd.parent = parent;
    
    const result = helpInstance.visibleGlobalOptions(cmd);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].long, '--alpha');
    assert.strictEqual(result[1].long, '--beta');
  });

  it('should handle parent with no options', function() {
    helpInstance.showGlobalOptions = true;
    const parent = new commander.Command('parent');
    const grandparent = new commander.Command('grandparent');
    grandparent.option('--visible');
    
    parent.parent = grandparent;
    const cmd = new commander.Command('test');
    cmd.parent = parent;
    
    const result = helpInstance.visibleGlobalOptions(cmd);
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].long, '--visible');
  });

  it('should not modify original options array', function() {
    helpInstance.showGlobalOptions = true;
    const parent = new commander.Command('parent');
    parent.option('--visible');
    
    const cmd = new commander.Command('test');
    cmd.parent = parent;
    
    const originalOptions = [...parent.options];
    helpInstance.visibleGlobalOptions(cmd);
    
    assert.deepStrictEqual(parent.options, originalOptions);
  });
});
