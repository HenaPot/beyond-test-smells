const assert = require('assert');
const commander = require('commander');
const stripColor = require('strip-color');
const { Command, Option, Argument } = commander;

describe('commander.Help', () => {
  let help;
  let cmd;

  beforeEach(() => {
    help = new commander.Help();
    cmd = new Command('test');
  });

  describe('constructor()', () => {
    it('should initialize with default values', () => {
      assert.strictEqual(help.helpWidth, undefined);
      assert.strictEqual(help.minWidthToWrap, 40);
      assert.strictEqual(help.sortSubcommands, false);
      assert.strictEqual(help.sortOptions, false);
      assert.strictEqual(help.showGlobalOptions, false);
    });
  });

  describe('prepareContext()', () => {
    it('should set helpWidth from context if not set', () => {
      help.prepareContext({ helpWidth: 100 });
      assert.strictEqual(help.helpWidth, 100);
    });

    it('should prioritize existing helpWidth over context', () => {
      help.helpWidth = 120;
      help.prepareContext({ helpWidth: 100 });
      assert.strictEqual(help.helpWidth, 120);
    });

    it('should use default 80 if no width provided', () => {
      help.prepareContext({});
      assert.strictEqual(help.helpWidth, 80);
    });
  });

  describe('visibleCommands()', () => {
    it('should return empty array for no commands', () => {
      assert.deepStrictEqual(help.visibleCommands(cmd), []);
    });

    it('should filter out hidden commands', () => {
      const sub1 = cmd.command('visible');
      const sub2 = cmd.command('hidden')._hidden;
      assert.deepStrictEqual(help.visibleCommands(cmd), [sub1]);
    });

    it('should include help command if not hidden', () => {
      cmd._getHelpCommand()._hidden = false;
      const visible = help.visibleCommands(cmd);
      assert.strictEqual(visible.length, 1);
      assert.strictEqual(visible[0].name(), 'help');
    });

    it('should sort commands when sortSubcommands enabled', () => {
      help.sortSubcommands = true;
      const sub2 = cmd.command('zebra');
      const sub1 = cmd.command('alpha');
      const visible = help.visibleCommands(cmd);
      assert.strictEqual(visible[0].name(), 'alpha');
      assert.strictEqual(visible[1].name(), 'zebra');
    });
  });

  describe('visibleOptions()', () => {
    it('should return empty array for no options', () => {
      assert.deepStrictEqual(help.visibleOptions(cmd), []);
    });

    it('should filter out hidden options', () => {
      cmd.option('--visible', 'visible option');
      cmd.option('--hidden', 'hidden option').hidden = true;
      assert.strictEqual(help.visibleOptions(cmd).length, 1);
    });

    it('should include help option if not conflicting', () => {
      cmd._getHelpOption().hidden = false;
      const visible = help.visibleOptions(cmd);
      assert.strictEqual(visible.length, 1);
      assert(visible[0].long.includes('help'));
    });

    it('should handle conflicting help flags', () => {
      cmd.option('-h, --help', 'custom help');
      const visible = help.visibleOptions(cmd);
      assert.strictEqual(visible.length, 1);
      assert.strictEqual(visible[0].description, 'custom help');
    });

    it('should sort options when sortOptions enabled', () => {
      help.sortOptions = true;
      cmd.option('--zebra', 'zebra option');
      cmd.option('--alpha', 'alpha option');
      const visible = help.visibleOptions(cmd);
      assert(visible[0].long.includes('alpha'));
      assert(visible[1].long.includes('zebra'));
    });
  });

  describe('visibleGlobalOptions()', () => {
    it('should return empty array when showGlobalOptions disabled', () => {
      const parent = new Command('parent');
      parent.option('--global', 'global option');
      cmd.parent = parent;
      assert.deepStrictEqual(help.visibleGlobalOptions(cmd), []);
    });

    it('should return global options when enabled', () => {
      help.showGlobalOptions = true;
      const parent = new Command('parent');
      parent.option('--global', 'global option');
      cmd.parent = parent;
      const visible = help.visibleGlobalOptions(cmd);
      assert.strictEqual(visible.length, 1);
      assert(visible[0].long.includes('global'));
    });
  });

  describe('visibleArguments()', () => {
    it('should return empty array for no arguments', () => {
      assert.deepStrictEqual(help.visibleArguments(cmd), []);
    });

    it('should return arguments with descriptions', () => {
      cmd.argument('<input>', 'input file');
      cmd.argument('<output>', '');
      const visible = help.visibleArguments(cmd);
      assert.strictEqual(visible.length, 1);
      assert.strictEqual(visible[0].name(), 'input');
    });

    it('should apply legacy argument descriptions', () => {
      cmd.argument('<input>');
      cmd._argsDescription = { input: 'input file' };
      const visible = help.visibleArguments(cmd);
      assert.strictEqual(visible[0].description, 'input file');
    });
  });

  describe('formatItem()', () => {
    it('should format term and description with proper padding', () => {
      const result = help.formatItem('--option', 10, 'description', help);
      assert.strictEqual(
        stripColor(result),
        '  --option  description'
      );
    });

    it('should handle multi-line descriptions', () => {
      const result = help.formatItem('--long-option', 15, 'first line\nsecond line', help);
      const lines = result.split('\n');
      assert.strictEqual(stripColor(lines[0]), '  --long-option  first line');
      assert.strictEqual(stripColor(lines[1]), '                 second line');
    });
  });

  describe('boxWrap()', () => {
    it('should not wrap below minWidthToWrap', () => {
      help.minWidthToWrap = 40;
      const text = 'This is a long line that would normally wrap';
      const result = help.boxWrap(text, 30);
      assert.strictEqual(result, text);
    });

    it('should wrap long lines at word boundaries', () => {
      help.minWidthToWrap = 10;
      const text = 'This is a long line that should wrap';
      const result = help.boxWrap(text, 15);
      assert(result.includes('\n'));
      const lines = result.split('\n');
      assert(lines.every(line => stripColor(line).length <= 15));
    });

    it('should preserve existing line breaks', () => {
      const text = 'First line\nSecond line';
      const result = help.boxWrap(text, 10);
      assert.strictEqual(result, text);
    });
  });

  describe('displayWidth()', () => {
    it('should ignore ANSI color codes', () => {
      const colored = '\x1b[31mred\x1b[0m';
      assert.strictEqual(help.displayWidth(colored), 3);
    });
  });
});
