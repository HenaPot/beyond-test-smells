const assert = require('node:assert');
const commander = require('commander');
const { describe, it } = require('mocha');

describe('commander.Help.prototype.formatHelp', () => {
  function createMockCommand(options = {}) {
    return {
      _name: options.name || 'test',
      _description: options.description || '',
      _args: options.args || [],
      options: options.options || [],
      commands: options.commands || [],
      _usage: options.usage || '',
      helpGroup: options.helpGroup || undefined
    };
  }

  function createMockHelper(options = {}) {
    return {
      padWidth: () => options.termWidth || 20,
      helpWidth: options.helpWidth || 80,
      formatItem: (term, termWidth, description) => `${term.padEnd(termWidth)} ${description}`,
      styleTitle: (text) => `TITLE:${text}`,
      styleUsage: (text) => `USAGE:${text}`,
      styleCommandDescription: (text) => `DESC:${text}`,
      styleArgumentTerm: (text) => `ARG:${text}`,
      styleArgumentDescription: (text) => `ARG_DESC:${text}`,
      styleOptionTerm: (text) => `OPT:${text}`,
      styleOptionDescription: (text) => `OPT_DESC:${text}`,
      styleSubcommandTerm: (text) => `CMD:${text}`,
      styleSubcommandDescription: (text) => `CMD_DESC:${text}`,
      commandUsage: (cmd) => cmd._usage || `<${cmd._name}>`,
      commandDescription: (cmd) => cmd._description,
      visibleArguments: (cmd) => cmd._args,
      visibleOptions: (cmd) => cmd.options,
      visibleCommands: (cmd) => cmd.commands,
      visibleGlobalOptions: (cmd) => [],
      argumentTerm: (arg) => arg.name(),
      argumentDescription: (arg) => arg.description,
      optionTerm: (opt) => opt.flags,
      optionDescription: (opt) => opt.description,
      subcommandTerm: (cmd) => cmd._name,
      subcommandDescription: (cmd) => cmd._description,
      boxWrap: (text, width) => text, // simplified for tests
      showGlobalOptions: false,
      ...options.helperExtras || {}
    };
  }

  const help = new commander.Help();

  it('should format basic command with no options or arguments', () => {
    const cmd = createMockCommand();
    const helper = createMockHelper();
    const result = help.formatHelp(cmd, helper);

    assert.match(result, /TITLE:Usage:/);
    assert.match(result, /USAGE:<test>/);
    assert.doesNotMatch(result, /Arguments:/);
    assert.doesNotMatch(result, /Options:/);
    assert.doesNotMatch(result, /Commands:/);
  });

  it('should include description when present', () => {
    const cmd = createMockCommand({ description: 'Test description' });
    const helper = createMockHelper();
    const result = help.formatHelp(cmd, helper);

    assert.match(result, /DESC:Test description/);
  });

  it('should format arguments when present', () => {
    const cmd = createMockCommand({
      args: [
        { name: () => 'arg1', description: 'first arg' },
        { name: () => 'arg2', description: 'second arg' }
      ]
    });
    const helper = createMockHelper();
    const result = help.formatHelp(cmd, helper);

    assert.match(result, /Arguments:/);
    assert.match(result, /ARG:arg1.*ARG_DESC:first arg/);
    assert.match(result, /ARG:arg2.*ARG_DESC:second arg/);
  });

  it('should format options when present', () => {
    const cmd = createMockCommand({
      options: [
        { flags: '-f, --file', description: 'input file' },
        { flags: '-v, --verbose', description: 'verbose output' }
      ]
    });
    const helper = createMockHelper();
    const result = help.formatHelp(cmd, helper);

    assert.match(result, /Options:/);
    assert.match(result, /OPT:-f, --file.*OPT_DESC:input file/);
    assert.match(result, /OPT:-v, --verbose.*OPT_DESC:verbose output/);
  });

  it('should group options by helpGroupHeading', () => {
    const cmd = createMockCommand({
      options: [
        { flags: '-f', description: 'file', helpGroupHeading: 'Input:' },
        { flags: '-o', description: 'output', helpGroupHeading: 'Output:' },
        { flags: '-v', description: 'verbose' }
      ]
    });
    const helper = createMockHelper();
    const result = help.formatHelp(cmd, helper);

    assert.match(result, /Input:/);
    assert.match(result, /Output:/);
    assert.match(result, /Options:/);
    assert.match(result, /OPT:-f.*OPT_DESC:file/);
    assert.match(result, /OPT:-o.*OPT_DESC:output/);
    assert.match(result, /OPT:-v.*OPT_DESC:verbose/);
  });

  it('should format subcommands when present', () => {
    const cmd = createMockCommand({
      commands: [
        createMockCommand({ name: 'init', description: 'Initialize project' }),
        createMockCommand({ name: 'build', description: 'Build project' })
      ]
    });
    const helper = createMockHelper();
    const result = help.formatHelp(cmd, helper);

    assert.match(result, /Commands:/);
    assert.match(result, /CMD:init.*CMD_DESC:Initialize project/);
    assert.match(result, /CMD:build.*CMD_DESC:Build project/);
  });

  it('should group subcommands by helpGroup', () => {
    const cmd = createMockCommand({
      commands: [
        createMockCommand({ name: 'dev', description: 'Dev commands', helpGroup: 'Dev:' }),
        createMockCommand({ name: 'prod', description: 'Prod commands', helpGroup: 'Prod:' })
      ]
    });
    const helper = createMockHelper();
    const result = help.formatHelp(cmd, helper);

    assert.match(result, /Dev:/);
    assert.match(result, /Prod:/);
    assert.doesNotMatch(result, /Commands:/);
  });

  it('should include global options when showGlobalOptions is true', () => {
    const cmd = createMockCommand();
    const helper = createMockHelper({
      helperExtras: {
        showGlobalOptions: true,
        visibleGlobalOptions: () => [
          { flags: '--debug', description: 'Debug mode' }
        ]
      }
    });
    const result = help.formatHelp(cmd, helper);

    assert.match(result, /Global Options:/);
    assert.match(result, /OPT:--debug.*OPT_DESC:Debug mode/);
  });

  it('should respect helpWidth for wrapping', () => {
    const longText = 'This is a very long description that should be wrapped to fit within the specified width';
    const cmd = createMockCommand({ description: longText });
    const helper = createMockHelper({
      helpWidth: 40,
      boxWrap: (text, width) => {
        assert.strictEqual(width, 40);
        return 'WRAPPED:' + text;
      }
    });
    const result = help.formatHelp(cmd, helper);

    assert.match(result, /WRAPPED:DESC:This is a very long description/);
  });
});
