const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.optsWithGlobals', function() {
  it('should return empty object when no options are set', function() {
    const program = new commander.Command();
    const result = program.optsWithGlobals();
    assert.deepStrictEqual(result, {});
  });

  it('should return local options when no global options are set', function() {
    const program = new commander.Command();
    program.option('-l, --local', 'local option');
    program.parse(['node', 'test', '--local']);
    const result = program.optsWithGlobals();
    assert.deepStrictEqual(result, { local: true });
  });

  it('should merge local and global options with globals taking precedence', function() {
    const root = new commander.Command();
    root.option('-g, --global <value>', 'global option');
    
    const sub = root.command('sub');
    sub.option('-g, --global <value>', 'global option');
    sub.option('-l, --local <value>', 'local option');
    
    root.parse(['node', 'test', '--global', 'root', 'sub', '--global', 'sub', '--local', 'custom']);
    
    const result = sub.optsWithGlobals();
    assert.deepStrictEqual(result, {
      global: 'sub', // global from sub takes precedence over root
      local: 'custom'
    });
  });

  it('should include options from all ancestor commands', function() {
    const root = new commander.Command();
    root.option('-r, --root', 'root option');
    
    const parent = root.command('parent');
    parent.option('-p, --parent', 'parent option');
    
    const child = parent.command('child');
    child.option('-c, --child', 'child option');
    
    root.parse(['node', 'test', '--root', 'parent', '--parent', 'child', '--child']);
    
    const result = child.optsWithGlobals();
    assert.deepStrictEqual(result, {
      root: true,
      parent: true,
      child: true
    });
  });

  it('should handle boolean and value options correctly', function() {
    const root = new commander.Command();
    root.option('-b, --bool', 'boolean option');
    root.option('-v, --value <val>', 'value option');
    
    const sub = root.command('sub');
    sub.option('-b, --bool', 'boolean option');
    
    root.parse(['node', 'test', '--bool', '--value', 'root', 'sub', '--bool']);
    
    const result = sub.optsWithGlobals();
    assert.deepStrictEqual(result, {
      bool: true,
      value: 'root'
    });
  });
});
