const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('longestSubcommandTermLength', function() {
  // Create mock helper object
  function createMockHelper(commands, displayWidth = (s) => s.length) {
    return {
      visibleCommands: () => commands,
      subcommandTerm: (cmd) => cmd.name,
      styleSubcommandTerm: (term) => term, // No styling by default
    };
  }

  it('should return 0 when no subcommands', function() {
    const helper = createMockHelper([]);
    const help = new Help();
    help.displayWidth = (s) => s.length;

    const result = help.longestSubcommandTermLength({}, helper);
    assert.strictEqual(result, 0);
  });

  it('should return length of single subcommand', function() {
    const commands = [{ name: 'install' }];
    const helper = createMockHelper(commands);
    const help = new Help();
    help.displayWidth = (s) => s.length;

    const result = help.longestSubcommandTermLength({}, helper);
    assert.strictEqual(result, 'install'.length);
  });

  it('should return longest length from multiple subcommands', function() {
    const commands = [
      { name: 'init' },
      { name: 'install' },
      { name: 'update' }
    ];
    const helper = createMockHelper(commands);
    const help = new Help();
    help.displayWidth = (s) => s.length;

    const result = help.longestSubcommandTermLength({}, helper);
    assert.strictEqual(result, 'install'.length);
  });

  it('should account for display width (not just string length)', function() {
    const commands = [
      { name: 'init' },
      { name: 'install' }
    ];
    const helper = createMockHelper(commands);
    const help = new Help();
    // Make displayWidth return double the actual length
    help.displayWidth = (s) => s.length * 2;

    const result = help.longestSubcommandTermLength({}, helper);
    assert.strictEqual(result, 'install'.length * 2);
  });

  it('should account for styled subcommand terms', function() {
    const commands = [
      { name: 'init' },
      { name: 'install' }
    ];
    // Custom helper with styling that adds brackets
    const helper = {
      visibleCommands: () => commands,
      subcommandTerm: (cmd) => cmd.name,
      styleSubcommandTerm: (term) => `[${term}]`, // Adds 2 characters
    };
    const help = new Help();
    help.displayWidth = (s) => s.length;

    const result = help.longestSubcommandTermLength({}, helper);
    assert.strictEqual(result, '[install]'.length);
  });

  it('should ignore hidden commands', function() {
    const allCommands = [
      { name: 'init', hidden: true },
      { name: 'install' },
      { name: 'update', hidden: true }
    ];
    // Helper that filters out hidden commands
    const helper = {
      visibleCommands: () => allCommands.filter(cmd => !cmd.hidden),
      subcommandTerm: (cmd) => cmd.name,
      styleSubcommandTerm: (term) => term,
    };
    const help = new Help();
    help.displayWidth = (s) => s.length;

    const result = help.longestSubcommandTermLength({}, helper);
    assert.strictEqual(result, 'install'.length);
  });
});
