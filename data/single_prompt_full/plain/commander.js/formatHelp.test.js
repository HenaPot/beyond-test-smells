const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.formatHelp', () => {
  let cmd;
  let helper;
  let formatHelp;

  beforeEach(() => {
    // Create a minimal command and helper for testing
    cmd = new commander.Command('test');
    helper = new commander.Help();

    // Stub helper methods with basic implementations
    helper.padWidth = () => 20;
    helper.formatItem = (term, termWidth, description) => `${term.padEnd(termWidth)} ${description}`;
    helper.styleTitle = (text) => `*${text}*`;
    helper.styleUsage = (text) => `[${text}]`;
    helper.commandUsage = () => 'test [options]';
    helper.commandDescription = () => 'Test command description';
    helper.styleCommandDescription = (text) => `>${text}<`;
    helper.boxWrap = (text) => text;
    helper.visibleArguments = () => [];
    helper.visibleOptions = () => [];
    helper.visibleGlobalOptions = () => [];
    helper.visibleCommands = () => [];
    helper.showGlobalOptions = false;
    helper.helpWidth = 80;

    // Test subject
    formatHelp = commander.Help.prototype.formatHelp.bind(helper);
  });

  it('should include usage section with styled title and usage', () => {
    const result = formatHelp(cmd, helper);
    assert.match(result, /\*Usage:\* \[test \[options\]\]/);
  });

  it('should include description section when present', () => {
    const result = formatHelp(cmd, helper);
    assert.match(result, />Test command description</);
  });

  it('should not include arguments section when no arguments', () => {
    const result = formatHelp(cmd, helper);
    assert.doesNotMatch(result, /Arguments:/);
  });

  it('should include arguments section when arguments present', () => {
    helper.visibleArguments = () => [{
      _name: 'file',
      description: 'Input file'
    }];
    helper.argumentTerm = (arg) => arg._name;
    helper.styleArgumentTerm = (text) => `<${text}>`;
    helper.argumentDescription = (arg) => arg.description;
    helper.styleArgumentDescription = (text) => `{${text}}`;

    const result = formatHelp(cmd, helper);
    assert.match(result, /Arguments:[\s\S]*<file>\s+{Input file}/);
  });

  it('should include options section when options present', () => {
    helper.visibleOptions = () => [{
      flags: '-f, --file <file>',
      description: 'Specify input file'
    }];
    helper.optionTerm = (opt) => opt.flags;
    helper.styleOptionTerm = (text) => `[${text}]`;
    helper.optionDescription = (opt) => opt.description;
    helper.styleOptionDescription = (text) => `(${text})`;

    const result = formatHelp(cmd, helper);
    assert.match(result, /Options:[\s\S]*\[\-f, --file <file>\]\s+\(Specify input file\)/);
  });

  it('should include grouped options when helpGroupHeading specified', () => {
    helper.visibleOptions = () => [{
      flags: '-f, --file <file>',
      description: 'Specify input file',
      helpGroupHeading: 'File Options:'
    }];
    helper.optionTerm = (opt) => opt.flags;
    helper.optionDescription = (opt) => opt.description;

    const result = formatHelp(cmd, helper);
    assert.match(result, /File Options:/);
  });

  it('should include global options when showGlobalOptions is true', () => {
    helper.showGlobalOptions = true;
    helper.visibleGlobalOptions = () => [{
      flags: '--verbose',
      description: 'Enable verbose output'
    }];
    helper.optionTerm = (opt) => opt.flags;
    helper.optionDescription = (opt) => opt.description;

    const result = formatHelp(cmd, helper);
    assert.match(result, /Global Options:[\s\S]*--verbose\s+Enable verbose output/);
  });

  it('should include commands section when subcommands present', () => {
    const subCmd = new commander.Command('sub');
    cmd.addCommand(subCmd);
    helper.visibleCommands = () => [subCmd];
    helper.subcommandTerm = (sub) => sub.name();
    helper.styleSubcommandTerm = (text) => `cmd:${text}`;
    helper.subcommandDescription = (sub) => sub.description();
    helper.styleSubcommandDescription = (text) => `desc:${text}`;

    const result = formatHelp(cmd, helper);
    assert.match(result, /Commands:[\s\S]*cmd:sub\s+desc:undefined/);
  });

  it('should use custom help width when specified', () => {
    helper.boxWrap = (text, width) => `[${width}:${text}]`;
    helper.helpWidth = 60;
    
    const result = formatHelp(cmd, helper);
    assert.match(result, /\[60:>Test command description<\]/);
  });
});
