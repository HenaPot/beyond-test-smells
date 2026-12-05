const assert = require('assert');
const commander = require('commander');
const { stripColor } = require('./strip-color'); // Assuming this is available or mocked

describe('commander.Help', () => {
  let help;

  beforeEach(() => {
    help = new commander.Help();
  });

  describe('constructor', () => {
    it('should initialize with default values', () => {
      assert.strictEqual(help.helpWidth, undefined);
      assert.strictEqual(help.minWidthToWrap, 40);
      assert.strictEqual(help.sortSubcommands, false);
      assert.strictEqual(help.sortOptions, false);
      assert.strictEqual(help.showGlobalOptions, false);
    });
  });

  describe('prepareContext', () => {
    it('should set helpWidth from contextOptions if not already set', () => {
      help.prepareContext({ helpWidth: 100 });
      assert.strictEqual(help.helpWidth, 100);
    });

    it('should prefer existing helpWidth over contextOptions', () => {
      help.helpWidth = 90;
      help.prepareContext({ helpWidth: 100 });
      assert.strictEqual(help.helpWidth, 90);
    });

    it('should use default 80 if no values provided', () => {
      help.prepareContext({});
      assert.strictEqual(help.helpWidth, 80);
    });
  });

  describe('visibleCommands', () => {
    it('should return visible commands excluding hidden ones', () => {
      const cmd = new commander.Command('test');
      const visible = cmd.command('visible');
      cmd.command('hidden')._hidden = true;
      
      const result = help.visibleCommands(cmd);
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0], visible);
    });

    it('should include help command if not hidden', () => {
      const cmd = new commander.Command('test');
      cmd._getHelpCommand = () => new commander.Command('help');

      const result = help.visibleCommands(cmd);
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].name(), 'help');
    });

    it('should sort commands when sortSubcommands is true', () => {
      help.sortSubcommands = true;
      const cmd = new commander.Command('test');
      const cmdB = cmd.command('b');
      const cmdA = cmd.command('a');

      const result = help.visibleCommands(cmd);
      assert.strictEqual(result.length, 2);
      assert.strictEqual(result[0], cmdA);
      assert.strictEqual(result[1], cmdB);
    });
  });

  describe('visibleOptions', () => {
    it('should return visible options excluding hidden ones', () => {
      const cmd = new commander.Command('test');
      const visible = cmd.option('--visible');
      cmd.option('--hidden').hidden = true;
      
      const result = help.visibleOptions(cmd);
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0], visible);
    });

    it('should handle conflicting help option flags', () => {
      const cmd = new commander.Command('test');
      cmd.option('-h, --help-me');
      
      // Mock _getHelpOption
      cmd._getHelpOption = () => new commander.Option('-h, --help', 'help description');
      
      const result = help.visibleOptions(cmd);
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].long, '--help-me');
    });

    it('should sort options when sortOptions is true', () => {
      help.sortOptions = true;
      const cmd = new commander.Command('test');
      const optB = cmd.option('--beta');
      const optA = cmd.option('--alpha');

      const result = help.visibleOptions(cmd);
      assert.strictEqual(result.length, 2);
      assert.strictEqual(result[0], optA);
      assert.strictEqual(result[1], optB);
    });
  });

  describe('visibleGlobalOptions', () => {
    it('should return empty array when showGlobalOptions is false', () => {
      const cmd = new commander.Command('test');
      const result = help.visibleGlobalOptions(cmd);
      assert.deepStrictEqual(result, []);
    });

    it('should return global options when showGlobalOptions is true', () => {
      help.showGlobalOptions = true;
      const parent = new commander.Command('parent');
      parent.option('--global');
      const cmd = new commander.Command('test');
      cmd.parent = parent;

      const result = help.visibleGlobalOptions(cmd);
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].long, '--global');
    });
  });

  describe('visibleArguments', () => {
    it('should return empty array when no arguments have descriptions', () => {
      const cmd = new commander.Command('test');
      cmd.argument('<foo>');
      
      const result = help.visibleArguments(cmd);
      assert.deepStrictEqual(result, []);
    });

    it('should return arguments with descriptions', () => {
      const cmd = new commander.Command('test');
      cmd.argument('<foo>', 'foo description');
      
      const result = help.visibleArguments(cmd);
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].description, 'foo description');
    });

    it('should apply _argsDescription legacy behavior', () => {
      const cmd = new commander.Command('test');
      cmd._argsDescription = { foo: 'legacy description' };
      cmd.argument('<foo>');
      
      const result = help.visibleArguments(cmd);
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].description, 'legacy description');
    });
  });

  describe('subcommandTerm', () => {
    it('should return command name with alias and options', () => {
      const cmd = new commander.Command('test');
      cmd.argument('<foo>');
      cmd.option('--option');
      cmd.alias('alias');
      
      const result = help.subcommandTerm(cmd);
      assert.strictEqual(result, 'test|alias [options] <foo>');
    });
  });

  describe('optionTerm', () => {
    it('should return option flags', () => {
      const option = new commander.Option('-f, --flag');
      const result = help.optionTerm(option);
      assert.strictEqual(result, '-f, --flag');
    });
  });

  describe('displayWidth', () => {
    it('should return string length without ANSI colors', () => {
      const coloredString = '\x1b[31mred\x1b[0m';
      assert.strictEqual(help.displayWidth(coloredString), 3);
    });
  });

  describe('boxWrap', () => {
    it('should not wrap when width is less than minWidthToWrap', () => {
      const str = 'a long string that should not be wrapped';
      const result = help.boxWrap(str, 30);
      assert.strictEqual(result, str);
    });

    it('should wrap at whitespace when possible', () => {
      const str = 'a long string that should be wrapped';
      help.minWidthToWrap = 10;
      const result = help.boxWrap(str, 15);
      assert.strictEqual(result.split('\n').length, 3);
    });

    it('should preserve existing line breaks', () => {
      const str = 'first line\nsecond line';
      const result = help.boxWrap(str, 5);
      assert.strictEqual(result, str);
    });
  });
});
