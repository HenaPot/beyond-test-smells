const assert = require('assert');
const { Command } = require('commander');
const sinon = require('sinon');

describe('Command', function() {
  describe('constructor', function() {
    it('should initialize with default values', function() {
      const cmd = new Command();
      assert.strictEqual(cmd._name, '');
      assert.deepStrictEqual(cmd.commands, []);
      assert.deepStrictEqual(cmd.options, []);
      assert.strictEqual(cmd.parent, null);
    });

    it('should initialize with provided name', function() {
      const name = 'test';
      const cmd = new Command(name);
      assert.strictEqual(cmd._name, name);
    });
  });

  describe('command()', function() {
    it('should add a subcommand', function() {
      const program = new Command();
      const sub = program.command('sub');
      assert.strictEqual(program.commands.length, 1);
      assert.strictEqual(sub, program.commands[0]);
      assert.strictEqual(sub._name, 'sub');
      assert.strictEqual(sub.parent, program);
    });

    it('should throw when adding duplicate command', function() {
      const program = new Command();
      program.command('sub');
      assert.throws(() => program.command('sub'), /cannot add command/);
    });

    it('should accept command with arguments', function() {
      const program = new Command();
      const sub = program.command('sub <arg>');
      assert.strictEqual(sub.registeredArguments.length, 1);
    });
  });

  describe('option()', function() {
    it('should add an option', function() {
      const program = new Command();
      program.option('-f, --flag', 'description');
      assert.strictEqual(program.options.length, 1);
      const option = program.options[0];
      assert.strictEqual(option.short, '-f');
      assert.strictEqual(option.long, '--flag');
      assert.strictEqual(option.description, 'description');
    });

    it('should throw when adding duplicate option', function() {
      const program = new Command();
      program.option('-f, --flag');
      assert.throws(() => program.option('-f'), /Cannot add option/);
    });
  });

  describe('action()', function() {
    it('should set action handler', function() {
      const program = new Command();
      const spy = sinon.spy();
      program.action(spy);
      assert.strictEqual(program._actionHandler, spy);
    });

    it('should call action handler with arguments', function() {
      const program = new Command();
      const spy = sinon.spy();
      program.argument('<arg>').action(spy);
      program.parse(['node', 'test', 'value']);
      assert(spy.calledWith('value', program.opts(), program));
    });
  });

  describe('parse()', function() {
    it('should parse arguments', function() {
      const program = new Command();
      const spy = sinon.spy();
      program
        .option('-f, --flag')
        .argument('[arg]')
        .action(spy);
      
      program.parse(['node', 'test', '--flag', 'value']);
      assert(spy.called);
      assert.strictEqual(program.opts().flag, true);
      assert.deepStrictEqual(program.args, ['value']);
    });

    it('should handle unknown options when allowed', function() {
      const program = new Command();
      program.allowUnknownOption();
      program.parse(['node', 'test', '--unknown']);
      assert.deepStrictEqual(program.args, ['--unknown']);
    });
  });

  describe('version()', function() {
    it('should set version and add version option', function() {
      const program = new Command();
      const version = '1.0.0';
      program.version(version);
      assert.strictEqual(program._version, version);
      assert.strictEqual(
        program.options.some(opt => opt.long === '--version'),
        true
      );
    });

    it('should output version when flag used', function() {
      const program = new Command();
      const writeOutStub = sinon.stub(process.stdout, 'write');
      program.version('1.0.0').parse(['node', 'test', '--version']);
      assert(writeOutStub.calledWith('1.0.0\n'));
      writeOutStub.restore();
    });
  });

  describe('help()', function() {
    it('should output help information', function() {
      const program = new Command();
      const writeOutStub = sinon.stub(process.stdout, 'write');
      program.help();
      assert(writeOutStub.called);
      writeOutStub.restore();
    });
  });

  describe('alias()', function() {
    it('should add command alias', function() {
      const program = new Command();
      program.alias('alt');
      assert.deepStrictEqual(program._aliases, ['alt']);
    });

    it('should return first alias when called without argument', function() {
      const program = new Command();
      program.alias('alt1').alias('alt2');
      assert.strictEqual(program.alias(), 'alt1');
    });
  });

  describe('description()', function() {
    it('should set and get description', function() {
      const program = new Command();
      const desc = 'test description';
      program.description(desc);
      assert.strictEqual(program.description(), desc);
    });
  });
});
