const assert = require('assert');
const commander = require('commander');
const { Option } = commander;

describe('Option', () => {
  describe('constructor', () => {
    it('should initialize with flags and description', () => {
      const option = new Option('-f, --file <file>', 'input file');
      assert.strictEqual(option.flags, '-f, --file <file>');
      assert.strictEqual(option.description, 'input file');
    });

    it('should handle empty description', () => {
      const option = new Option('-f');
      assert.strictEqual(option.description, '');
    });

    it('should detect required option', () => {
      const option = new Option('--file <file>');
      assert.strictEqual(option.required, true);
      assert.strictEqual(option.optional, false);
    });

    it('should detect optional option', () => {
      const option = new Option('--file [file]');
      assert.strictEqual(option.required, false);
      assert.strictEqual(option.optional, true);
    });

    it('should detect variadic option', () => {
      const option = new Option('--files <file...>');
      assert.strictEqual(option.variadic, true);
    });

    it('should parse short and long flags', () => {
      const option = new Option('-f, --file <file>');
      assert.strictEqual(option.short, '-f');
      assert.strictEqual(option.long, '--file');
    });

    it('should detect negated option', () => {
      const option = new Option('--no-color');
      assert.strictEqual(option.negate, true);
    });
  });

  describe('default()', () => {
    it('should set default value', () => {
      const option = new Option('--port <number>').default(8080);
      assert.strictEqual(option.defaultValue, 8080);
    });

    it('should set default value with description', () => {
      const option = new Option('--port <number>').default(8080, 'default port');
      assert.strictEqual(option.defaultValue, 8080);
      assert.strictEqual(option.defaultValueDescription, 'default port');
    });
  });

  describe('preset()', () => {
    it('should set preset argument', () => {
      const option = new Option('--color').preset('RGB');
      assert.strictEqual(option.presetArg, 'RGB');
    });
  });

  describe('conflicts()', () => {
    it('should add single conflict', () => {
      const option = new Option('--rgb').conflicts('cmyk');
      assert.deepStrictEqual(option.conflictsWith, ['cmyk']);
    });

    it('should add multiple conflicts', () => {
      const option = new Option('--js').conflicts(['ts', 'jsx']);
      assert.deepStrictEqual(option.conflictsWith, ['ts', 'jsx']);
    });
  });

  describe('implies()', () => {
    it('should set implied options', () => {
      const option = new Option('--trace').implies({ log: 'trace.txt' });
      assert.deepStrictEqual(option.implied, { log: 'trace.txt' });
    });

    it('should handle string implies', () => {
      const option = new Option('--dev').implies('debug');
      assert.deepStrictEqual(option.implied, { debug: true });
    });
  });

  describe('env()', () => {
    it('should set environment variable', () => {
      const option = new Option('--port').env('PORT');
      assert.strictEqual(option.envVar, 'PORT');
    });
  });

  describe('argParser()', () => {
    it('should set parse function', () => {
      const parser = (val) => parseInt(val, 10);
      const option = new Option('--port').argParser(parser);
      assert.strictEqual(option.parseArg, parser);
    });
  });

  describe('makeOptionMandatory()', () => {
    it('should set mandatory flag', () => {
      const option = new Option('--required').makeOptionMandatory();
      assert.strictEqual(option.mandatory, true);
    });

    it('should unset mandatory flag', () => {
      const option = new Option('--optional').makeOptionMandatory(false);
      assert.strictEqual(option.mandatory, false);
    });
  });

  describe('hideHelp()', () => {
    it('should set hidden flag', () => {
      const option = new Option('--secret').hideHelp();
      assert.strictEqual(option.hidden, true);
    });

    it('should unset hidden flag', () => {
      const option = new Option('--visible').hideHelp(false);
      assert.strictEqual(option.hidden, false);
    });
  });

  describe('choices()', () => {
    it('should set choices and parse function', () => {
      const option = new Option('--color').choices(['red', 'green', 'blue']);
      assert.deepStrictEqual(option.argChoices, ['red', 'green', 'blue']);
      assert.ok(typeof option.parseArg === 'function');
    });

    it('should throw for invalid choice', () => {
      const option = new Option('--color').choices(['red', 'green', 'blue']);
      assert.throws(() => option.parseArg('yellow'), /Allowed choices are red, green, blue/);
    });
  });

  describe('name()', () => {
    it('should return long name without prefix', () => {
      const option = new Option('--file-name');
      assert.strictEqual(option.name(), 'file-name');
    });

    it('should return short name without prefix', () => {
      const option = new Option('-f');
      assert.strictEqual(option.name(), 'f');
    });
  });

  describe('attributeName()', () => {
    it('should return camelCase name', () => {
      const option = new Option('--file-name');
      assert.strictEqual(option.attributeName(), 'fileName');
    });

    it('should handle negated options', () => {
      const option = new Option('--no-color');
      assert.strictEqual(option.attributeName(), 'color');
    });
  });

  describe('helpGroup()', () => {
    it('should set help group heading', () => {
      const option = new Option('--advanced').helpGroup('Advanced Options');
      assert.strictEqual(option.helpGroupHeading, 'Advanced Options');
    });
  });

  describe('is()', () => {
    it('should match short flag', () => {
      const option = new Option('-f, --file');
      assert.strictEqual(option.is('-f'), true);
    });

    it('should match long flag', () => {
      const option = new Option('-f, --file');
      assert.strictEqual(option.is('--file'), true);
    });

    it('should not match other flags', () => {
      const option = new Option('-f, --file');
      assert.strictEqual(option.is('--other'), false);
    });
  });

  describe('isBoolean()', () => {
    it('should return true for boolean option', () => {
      const option = new Option('--verbose');
      assert.strictEqual(option.isBoolean(), true);
    });

    it('should return false for required option', () => {
      const option = new Option('--file <file>');
      assert.strictEqual(option.isBoolean(), false);
    });

    it('should return false for optional option', () => {
      const option = new Option('--file [file]');
      assert.strictEqual(option.isBoolean(), false);
    });

    it('should return false for negated option', () => {
      const option = new Option('--no-color');
      assert.strictEqual(option.isBoolean(), false);
    });
  });
});
