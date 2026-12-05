const assert = require('assert');
const commander = require('commander');
const { InvalidArgumentError } = commander;

describe('commander.Argument', () => {
  describe('constructor', () => {
    it('should initialize required argument with <> syntax', () => {
      const arg = new commander.Argument('<name>');
      assert.strictEqual(arg.name(), 'name');
      assert.strictEqual(arg.required, true);
      assert.strictEqual(arg.variadic, false);
      assert.strictEqual(arg.description, '');
    });

    it('should initialize optional argument with [] syntax', () => {
      const arg = new commander.Argument('[name]', 'description');
      assert.strictEqual(arg.name(), 'name');
      assert.strictEqual(arg.required, false);
      assert.strictEqual(arg.variadic, false);
      assert.strictEqual(arg.description, 'description');
    });

    it('should initialize required argument with plain name', () => {
      const arg = new commander.Argument('name');
      assert.strictEqual(arg.name(), 'name');
      assert.strictEqual(arg.required, true);
      assert.strictEqual(arg.variadic, false);
    });

    it('should initialize variadic argument with ... suffix', () => {
      const arg = new commander.Argument('<names...>');
      assert.strictEqual(arg.name(), 'names');
      assert.strictEqual(arg.required, true);
      assert.strictEqual(arg.variadic, true);
    });

    it('should initialize optional variadic argument with [] and ... suffix', () => {
      const arg = new commander.Argument('[names...]');
      assert.strictEqual(arg.name(), 'names');
      assert.strictEqual(arg.required, false);
      assert.strictEqual(arg.variadic, true);
    });
  });

  describe('default', () => {
    it('should set default value and description', () => {
      const arg = new commander.Argument('<name>');
      const result = arg.default('default', 'default description');
      assert.strictEqual(arg.defaultValue, 'default');
      assert.strictEqual(arg.defaultValueDescription, 'default description');
      assert.strictEqual(result, arg); // should return this for chaining
    });

    it('should set default value without description', () => {
      const arg = new commander.Argument('<name>');
      arg.default('default');
      assert.strictEqual(arg.defaultValue, 'default');
      assert.strictEqual(arg.defaultValueDescription, undefined);
    });
  });

  describe('argParser', () => {
    it('should set custom parser function', () => {
      const arg = new commander.Argument('<name>');
      const parser = (val) => val.toUpperCase();
      const result = arg.argParser(parser);
      assert.strictEqual(arg.parseArg, parser);
      assert.strictEqual(result, arg); // should return this for chaining
    });
  });

  describe('choices', () => {
    it('should set choices and parser that validates them', () => {
      const arg = new commander.Argument('<color>');
      const result = arg.choices(['red', 'green', 'blue']);
      assert.deepStrictEqual(arg.argChoices, ['red', 'green', 'blue']);
      assert.ok(arg.parseArg);

      // Test the parser
      assert.strictEqual(arg.parseArg('red'), 'red');
      assert.throws(() => arg.parseArg('yellow'), InvalidArgumentError);
    });

    it('should work with variadic arguments', () => {
      const arg = new commander.Argument('<colors...>').choices(['red', 'green']);
      assert.deepStrictEqual(arg.parseArg('red', ['green']), ['green', 'red']);
    });

    it('should return the argument for chaining', () => {
      const arg = new commander.Argument('<name>');
      const result = arg.choices(['a', 'b']);
      assert.strictEqual(result, arg);
    });
  });

  describe('argRequired and argOptional', () => {
    it('should make argument required', () => {
      const arg = new commander.Argument('[name]').argRequired();
      assert.strictEqual(arg.required, true);
      assert.strictEqual(arg.name(), 'name');
    });

    it('should make argument optional', () => {
      const arg = new commander.Argument('<name>').argOptional();
      assert.strictEqual(arg.required, false);
      assert.strictEqual(arg.name(), 'name');
    });

    it('should return the argument for chaining', () => {
      const arg = new commander.Argument('<name>');
      assert.strictEqual(arg.argRequired(), arg);
      assert.strictEqual(arg.argOptional(), arg);
    });
  });

  describe('_concatValue', () => {
    it('should create new array with value when previous is default', () => {
      const arg = new commander.Argument('<names...>').default([]);
      const result = arg._concatValue('a', arg.defaultValue);
      assert.deepStrictEqual(result, ['a']);
    });

    it('should concat value to previous array', () => {
      const arg = new commander.Argument('<names...>');
      const result = arg._concatValue('b', ['a']);
      assert.deepStrictEqual(result, ['a', 'b']);
    });
  });
});
