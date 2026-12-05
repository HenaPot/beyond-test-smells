const assert = require('assert');
const commander = require('commander');
const { Command } = commander;

describe('Command.prototype.addHelpCommand', function() {
  let command;

  beforeEach(function() {
    command = new Command();
  });

  it('should handle legacy boolean true parameter', function() {
    const result = command.addHelpCommand(true);
    assert.strictEqual(result, command); // chaining
    // Verify legacy behavior by checking if help was added
    assert(command._hasHelpOption);
  });

  it('should handle legacy boolean false parameter', function() {
    const result = command.addHelpCommand(false);
    assert.strictEqual(result, command); // chaining
    assert(!command._hasHelpOption);
  });

  it('should handle legacy mode with description', function() {
    const description = 'deprecated help';
    const result = command.addHelpCommand(true, description);
    assert.strictEqual(result, command);
    // Actual effect would depend on helpCommand implementation
  });

  it('should handle modern mode with object parameter', function() {
    const helpConfig = { name: 'assist', description: 'get help' };
    const result = command.addHelpCommand(helpConfig);
    
    assert.strictEqual(result, command);
    assert.strictEqual(command._addImplicitHelpCommand, true);
    assert.deepStrictEqual(command._helpCommand, helpConfig);
    // Would need to inspect command._commands to verify initialization
  });

  it('should handle empty object parameter', function() {
    const result = command.addHelpCommand({});
    
    assert.strictEqual(result, command);
    assert.strictEqual(command._addImplicitHelpCommand, true);
    assert.deepStrictEqual(command._helpCommand, {});
  });

  it('should handle undefined parameter (defaults to true in legacy mode)', function() {
    const result = command.addHelpCommand();
    assert.strictEqual(result, command);
    assert(command._hasHelpOption);
  });

  it('should handle null parameter (treated as legacy mode)', function() {
    const result = command.addHelpCommand(null);
    assert.strictEqual(result, command);
    assert(command._hasHelpOption);
  });

  it('should handle chaining multiple calls', function() {
    const result = command
      .addHelpCommand(false)
      .addHelpCommand({ name: 'help' });
    
    assert.strictEqual(result, command);
    assert.strictEqual(command._addImplicitHelpCommand, true);
    assert.deepStrictEqual(command._helpCommand, { name: 'help' });
  });

  it('should ignore subsequent description in modern mode', function() {
    const helpConfig = { name: 'help' };
    const result = command.addHelpCommand(helpConfig, 'ignored description');
    
    assert.strictEqual(result, command);
    assert.deepStrictEqual(command._helpCommand, helpConfig);
  });
});
