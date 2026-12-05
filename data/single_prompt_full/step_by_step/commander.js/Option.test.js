const assert = require('assert');
const commander = require('commander');
const { Option } = commander;
const { InvalidArgumentError } = commander;

describe('Option', function() {
  describe('constructor', function() {
    it('should parse short flag', function() {
      const option = new Option('-f', 'file');
      assert.strictEqual(option.short, '-f');
      assert.strictEqual(option.long, undefined);
      assert.strictEqual(option.description, 'file');
      assert.strictEqual(option.required, false);
    });

    it('should parse long flag', function() {
      const option = new Option('--file', 'file');
      assert.strictEqual(option.short, undefined);
      assert.strictEqual(option.long, '--file');
      assert.strictEqual(option.description, 'file');
    });

    it('should parse combined flags', function() {
      const option = new Option('-f, --file', 'file');
      assert.strictEqual(option.short, '-f');
      assert.strictEqual(option.long, '--file');
    });

    it('should detect required argument', function() {
      const option = new Option('-f <file>');
      assert.strictEqual(option.required, true);
      assert.strictEqual(option.optional, false);
    });

    it('should detect optional argument', function() {
      const option = new Option('-f [file]');
      assert.strictEqual(option.required, false);
      assert.strictEqual(option.optional, true);
    });

    it('should detect variadic argument', function() {
      const option = new Option('-f <files...>');
      assert.strictEqual(option.variadic, true);
    });

    it('should detect negated flag', function() {
      const option = new Option('--no-color');
      assert.strictEqual(option.negate, true);
    });

    it('should initialize with default properties', function() {
      const option = new Option('-f');
      assert.strictEqual(option.description, '');
      assert.strictEqual(option.mandatory, false);
      assert.strictEqual(option.defaultValue, undefined);
      assert.strictEqual(option.hidden, false);
      assert.deepStrictEqual(option.conflictsWith, []);
    });
  });

  describe('methods', function() {
    let option;

    beforeEach(function() {
      option = new Option('-f, --file <file>', 'input file');
    });

    it('default() should set default value and description', function() {
      option.default('default.txt', 'default file');
      assert.strictEqual(option.defaultValue, 'default.txt');
      assert.strictEqual(option.defaultValueDescription, 'default file');
    });

    it('preset() should set preset argument', function() {
      option.preset('preset.txt');
      assert.strictEqual(option.presetArg, 'preset.txt');
    });

    it('env() should set environment variable', function() {
      option.env('FILE_PATH');
      assert.strictEqual(option.envVar, 'FILE_PATH');
    });

    it('hideHelp() should hide option', function() {
      option.hideHelp();
      assert.strictEqual(option.hidden, true);
      option.hideHelp(false);
      assert.strictEqual(option.hidden, false);
    });

    it('makeOptionMandatory() should set mandatory', function() {
      option.makeOptionMandatory();
      assert.strictEqual(option.mandatory, true);
      option.makeOptionMandatory(false);
      assert.strictEqual(option.mandatory, false);
    });

    it('conflicts() should add conflicting options', function() {
      option.conflicts('other');
      assert.deepStrictEqual(option.conflictsWith, ['other']);
      option.conflicts(['another', 'more']);
      assert.deepStrictEqual(option.conflictsWith, ['other', 'another', 'more']);
    });

    it('implies() should set implied options', function() {
      option.implies({ verbose: true });
      assert.deepStrictEqual(option.implied, { verbose: true });
      option.implies('debug');
      assert.deepStrictEqual(option.implied, { verbose: true, debug: true });
    });

    it('helpGroup() should set heading', function() {
      option.helpGroup('Advanced');
      assert.strictEqual(option.helpGroupHeading, 'Advanced');
    });

    it('is() should match flags', function() {
      assert.strictEqual(option.is('-f'), true);
      assert.strictEqual(option.is('--file'), true);
      assert.strictEqual(option.is('--other'), false);
    });

    it('isBoolean() should detect boolean options', function() {
      const boolOption = new Option('--verbose');
      assert.strictEqual(boolOption.isBoolean(), true);
      assert.strictEqual(option.isBoolean(), false);
    });

    it('choices() should restrict values and set parser', function() {
      option.choices(['a', 'b']);
      assert.deepStrictEqual(option.argChoices, ['a', 'b']);
      assert.doesNotThrow(() => option.parseArg('a'));
      assert.throws(() => option.parseArg('c'), InvalidArgumentError);
    });

    it('name() should return cleaned name', function() {
      assert.strictEqual(option.name(), 'file');
      const shortOption = new Option('-f');
      assert.strictEqual(shortOption.name(), 'f');
    });

    it('attributeName() should return camelCase name', function() {
      const opt = new Option('--long-name');
      assert.strictEqual(opt.attributeName(), 'longName');
      const negated = new Option('--no-color');
      assert.strictEqual(negated.attributeName(), 'color');
    });

    it('_concatValue() should handle arrays', function() {
      const result = option._concatValue('b', ['a']);
      assert.deepStrictEqual(result, ['a', 'b']);
      const first = option._concatValue('a', undefined);
      assert.deepStrictEqual(first, ['a']);
    });
  });

  describe('error cases', function() {
    it('should throw when choices contains invalid value', function() {
      const option = new Option('-f').choices(['a', 'b']);
      assert.throws(() => option.parseArg('c'), InvalidArgumentError);
    });

    it('should handle empty flags', function() {
      const option = new Option('', 'empty');
      assert.strictEqual(option.short, undefined);
      assert.strictEqual(option.long, undefined);
    });
  });
});
