const assert = require('assert');
const commander = require('commander');
const { EventEmitter } = require('events');

describe('commander.Command', () => {
  describe('constructor', () => {
    it('should create a command with default values when no name provided', () => {
      const cmd = new commander.Command();
      assert.strictEqual(cmd._name, '');
      assert.deepStrictEqual(cmd.commands, []);
      assert.deepStrictEqual(cmd.options, []);
    });

    it('should create a command with specified name', () => {
      const cmd = new commander.Command('test');
      assert.strictEqual(cmd._name, 'test');
    });

    it('should be an instance of EventEmitter', () => {
      const cmd = new commander.Command();
      assert(cmd instanceof EventEmitter);
    });
  });

  describe('command()', () => {
    it('should add a subcommand with specified name', () => {
      const program = new commander.Command();
      program.command('sub');
      assert.strictEqual(program.commands.length, 1);
      assert.strictEqual(program.commands[0]._name, 'sub');
    });

    it('should throw when adding duplicate command name', () => {
      const program = new commander.Command();
      program.command('sub');
      assert.throws(() => program.command('sub'), /cannot add command/);
    });

    it('should support command chaining', () => {
      const program = new commander.Command();
      const result = program.command('sub');
      assert.strictEqual(result, program.commands[0]);
    });
  });

  describe('option()', () => {
    it('should add an option with flags', () => {
      const program = new commander.Command();
      program.option('-f, --flag', 'description');
      assert.strictEqual(program.options.length, 1);
      assert.strictEqual(program.options[0].flags, '-f, --flag');
    });

    it('should throw when adding duplicate option', () => {
      const program = new commander.Command();
      program.option('-f, --flag');
      assert.throws(() => program.option('-f'), /Cannot add option/);
    });

    it('should support option chaining', () => {
      const program = new commander.Command();
      const result = program.option('-f');
      assert.strictEqual(result, program);
    });
  });

  describe('parse()', () => {
    it('should parse known options', () => {
      const program = new commander.Command();
      program.option('-f, --flag');
      program.parse(['node', 'test', '--flag']);
      assert.strictEqual(program.getOptionValue('flag'), true);
    });

    it('should throw on unknown option when not allowed', () => {
      const program = new commander.Command();
      assert.throws(() => program.parse(['node', 'test', '--unknown']), /unknown option/);
    });

    it('should not throw on unknown option when allowed', () => {
      const program = new commander.Command();
      program.allowUnknownOption();
      assert.doesNotThrow(() => program.parse(['node', 'test', '--unknown']));
    });
  });

  describe('version()', () => {
    it('should set version string', () => {
      const program = new commander.Command();
      program.version('1.0.0');
      assert.strictEqual(program._version, '1.0.0');
    });

    it('should add -V/--version flag', () => {
      const program = new commander.Command();
      program.version('1.0.0');
      const versionOption = program.options.find(opt => opt.short === '-V');
      assert(versionOption);
    });

    it('should output version when flag used', () => {
      const program = new commander.Command();
      let output = '';
      program.configureOutput({ writeOut: (str) => output += str });
      program.version('1.0.0');
      program.parse(['node', 'test', '--version']);
      assert(output.includes('1.0.0'));
    });
  });

  describe('help', () => {
    it('should output help information', () => {
      const program = new commander.Command();
      let output = '';
      program.configureOutput({ writeOut: (str) => output += str });
      program.help();
      assert(output.includes('Usage'));
    });

    it('should include command description', () => {
      const program = new commander.Command();
      program.description('test description');
      const helpText = program.helpInformation();
      assert(helpText.includes('test description'));
    });

    it('should include options in help', () => {
      const program = new commander.Command();
      program.option('-f, --flag', 'flag description');
      const helpText = program.helpInformation();
      assert(helpText.includes('flag description'));
    });
  });

  describe('action()', () => {
    it('should execute action handler', () => {
      const program = new commander.Command();
      let called = false;
      program.action(() => { called = true; });
      program.parse(['node', 'test']);
      assert(called);
    });

    it('should pass command to action handler', () => {
      const program = new commander.Command();
      let passedCmd;
      program.action((cmd) => { passedCmd = cmd; });
      program.parse(['node', 'test']);
      assert.strictEqual(passedCmd, program);
    });
  });

  describe('error handling', () => {
    it('should show help after error when configured', () => {
      const program = new commander.Command();
      program.showHelpAfterError();
      let output = '';
      program.configureOutput({ writeErr: (str) => output += str });
      assert.throws(() => program.unknownOption('--bad'), /unknown option/);
      assert(output.includes('Usage'));
    });

    it('should throw on missing required argument', () => {
      const program = new commander.Command();
      program.argument('<required>');
      assert.throws(() => program.parse(['node', 'test']), /missing required argument/);
    });

    it('should throw on missing mandatory option', () => {
      const program = new commander.Command();
      program.requiredOption('-r, --required');
      assert.throws(() => program.parse(['node', 'test']), /required option/);
    });
  });
});
