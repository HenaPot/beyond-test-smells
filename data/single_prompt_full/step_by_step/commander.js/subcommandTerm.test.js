const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.subcommandTerm', function() {
  const help = new Help();

  it('should return just the command name when no extras', function() {
    const cmd = createMockCommand({ name: 'test' });
    const result = help.subcommandTerm(cmd);
    assert.strictEqual(result, 'test');
  });

  it('should include first alias when present', function() {
    const cmd = createMockCommand({ name: 'test', aliases: ['alt'] });
    const result = help.subcommandTerm(cmd);
    assert.strictEqual(result, 'test|alt');
  });

  it('should include [options] when command has options', function() {
    const cmd = createMockCommand({ name: 'test', options: ['--verbose'] });
    const result = help.subcommandTerm(cmd);
    assert.strictEqual(result, 'test [options]');
  });

  it('should include arguments when present', function() {
    const cmd = createMockCommand({
      name: 'test',
      arguments: [{ required: true, name: 'file' }]
    });
    const result = help.subcommandTerm(cmd);
    assert.strictEqual(result, 'test <file>');
  });

  it('should combine all components when present', function() {
    const cmd = createMockCommand({
      name: 'test',
      aliases: ['alt'],
      options: ['--verbose'],
      arguments: [{ required: false, name: 'file' }]
    });
    const result = help.subcommandTerm(cmd);
    assert.strictEqual(result, 'test|alt [options] [file]');
  });

  it('should only include first alias when multiple exist', function() {
    const cmd = createMockCommand({
      name: 'test',
      aliases: ['alt1', 'alt2'],
    });
    const result = help.subcommandTerm(cmd);
    assert.strictEqual(result, 'test|alt1');
  });

  it('should throw when command is undefined', function() {
    assert.throws(() => help.subcommandTerm(undefined), TypeError);
  });
});

// Helper to create mock command objects
function createMockCommand({ name, aliases = [], options = [], arguments = [] }) {
  return {
    _name: name,
    _aliases: aliases,
    options: options,
    registeredArguments: arguments,
    // The actual humanReadableArgName function behavior
    humanReadableArgName: (arg) => {
      return arg.required ? `<${arg.name}>` : `[${arg.name}]`;
    }
  };
}

// Since the function uses a helper from the module scope, we need to mock it
function humanReadableArgName(arg) {
  return arg.required ? `<${arg.name}>` : `[${arg.name}]`;
}
