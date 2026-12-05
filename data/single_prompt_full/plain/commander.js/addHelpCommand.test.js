const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.addHelpCommand', () => {
  let cmd;

  beforeEach(() => {
    // Create a fresh command instance for each test
    cmd = new commander.Command();
  });

  it('should set _addImplicitHelpCommand and _helpCommand when passed an object', () => {
    const helpConfig = { name: 'help', description: 'Display help' };
    
    const result = cmd.addHelpCommand(helpConfig);
    
    assert.strictEqual(cmd._addImplicitHelpCommand, true);
    assert.deepStrictEqual(cmd._helpCommand, helpConfig);
    assert.strictEqual(result, cmd); // should return command for chaining
  });

  it('should delegate to helpCommand when passed a non-object (backwards compatibility)', () => {
    const spy = cmd.helpCommand = (...args) => {
      // Verify the arguments passed through
      assert.strictEqual(args[0], 'help');
      assert.strictEqual(args[1], 'old description');
      return cmd; // mimic the actual implementation
    };

    const result = cmd.addHelpCommand('help', 'old description');
    
    assert.strictEqual(result, cmd); // should return command for chaining
  });

  it('should initialize command group when passed an object', () => {
    const helpConfig = { name: 'help', description: 'Display help' };
    let initCalled = false;
    
    // Monkey-patch _initCommandGroup to verify it's called
    cmd._initCommandGroup = (config) => {
      initCalled = true;
      assert.deepStrictEqual(config, helpConfig);
    };

    cmd.addHelpCommand(helpConfig);
    
    assert(initCalled, '_initCommandGroup should have been called');
  });

  it('should handle empty object parameter', () => {
    const result = cmd.addHelpCommand({});
    
    assert.strictEqual(cmd._addImplicitHelpCommand, true);
    assert.deepStrictEqual(cmd._helpCommand, {});
    assert.strictEqual(result, cmd);
  });
});
