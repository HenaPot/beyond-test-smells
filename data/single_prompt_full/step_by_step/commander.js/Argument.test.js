const assert = require('assert');
const commander = require('commander');
const { InvalidArgumentError } = commander;

describe('commander.Argument', function() {
  describe('constructor', function() {
    it('should set required=true for plain names', function() {
      const arg = new commander.Argument('name');
      assert.strictEqual(arg.name(), 'name');
      assert.strictEqual(arg.required, true);
      assert.strictEqual(arg.variadic, false);
    });

    it('should set required=true for <name> format', function() {
      const arg = new commander.Argument('<required>');
      assert.strictEqual(arg.name(), 'required');
      assert.strictEqual(arg.required, true);
    });

    it('should set required=false for [name] format', function() {
      const arg = new commander.Argument('[optional]');
      assert.strictEqual(arg.name(), 'optional');
      assert.strictEqual(arg.required, false);
    });

    it('should detect variadic args with ... suffix', function() {
      const arg = new commander.Argument('<variadic...>');
      assert.strictEqual(arg.name(), 'variadic');
      assert.strictEqual(arg.variadic, true);
    });

    it('should handle description parameter', function() {
      const desc = 'test description';
      const arg = new commander.Argument('name', desc);
      assert.strictEqual(arg.description, desc);
    });
  });

  describe('name()', function() {
    it('should return the argument name without brackets', function() {
      assert.strictEqual(new commander.Argument('plain').name(), 'plain');
      assert.strictEqual(new commander.Argument('<required>').name(), 'required');
      assert.strictEqual(new commander.Argument('[optional]').name(), 'optional');
    });
  });

  describe('default()', function() {
    it('should set defaultValue and description', function() {
      const arg = new commander.Argument('name').default('value', 'description');
      assert.strictEqual(arg.defaultValue, 'value');
      assert.strictEqual(arg.defaultValueDescription, 'description');
    });

    it('should handle undefined description', function() {
      const arg = new commander.Argument('name').default('value');
      assert.strictEqual(arg.defaultValue, 'value');
      assert.strictEqual(arg.defaultValueDescription, undefined);
    });
  });

  describe('choices()', function() {
    it('should set choices and parseArg function', function() {
      const choices = ['a', 'b'];
      const arg = new commander.Argument('name').choices(choices);
      assert.deepStrictEqual(arg.argChoices, choices);
      assert.ok(typeof arg.parseArg === 'function');
    });

    it('should throw for invalid choices', function() {
      const arg = new commander.Argument('name').choices(['a', 'b']);
      assert.throws(() => arg.parseArg('c'), InvalidArgumentError);
    });

    it('should accept valid choices', function() {
      const arg = new commander.Argument('name').choices(['a', 'b']);
      assert.strictEqual(arg.parseArg('a'), 'a');
    });

    it('should handle variadic choices', function() {
      const arg = new commander.Argument('name...').choices(['a', 'b']);
      assert.deepStrictEqual(arg.parseArg('a'), ['a']);
      assert.deepStrictEqual(arg.parseArg('b', ['a']), ['a', 'b']);
    });
  });

  describe('argParser()', function() {
    it('should set custom parser function', function() {
      const parser = (arg) => arg.toUpperCase();
      const arg = new commander.Argument('name').argParser(parser);
      assert.strictEqual(arg.parseArg('test'), 'TEST');
    });
  });

  describe('argRequired() and argOptional()', function() {
    it('should toggle required flag', function() {
      const arg = new commander.Argument('[name]');
      assert.strictEqual(arg.required, false);
      
      arg.argRequired();
      assert.strictEqual(arg.required, true);
      
      arg.argOptional();
      assert.strictEqual(arg.required, false);
    });
  });

  describe('_concatValue()', function() {
    it('should create array for first value', function() {
      const arg = new commander.Argument('name...');
      const result = arg._concatValue('a', undefined);
      assert.deepStrictEqual(result, ['a']);
    });

    it('should concat to existing array', function() {
      const arg = new commander.Argument('name...');
      const result = arg._concatValue('b', ['a']);
      assert.deepStrictEqual(result, ['a', 'b']);
    });

    it('should create new array when previous was default', function() {
      const arg = new commander.Argument('name...');
      arg.defaultValue = ['default'];
      const result = arg._concatValue('a', arg.defaultValue);
      assert.deepStrictEqual(result, ['a']);
    });
  });

  describe('method chaining', function() {
    it('should support method chaining', function() {
      const arg = new commander.Argument('name')
        .default('value')
        .choices(['value', 'other'])
        .argOptional();
      
      assert.strictEqual(arg.defaultValue, 'value');
      assert.deepStrictEqual(arg.argChoices, ['value', 'other']);
      assert.strictEqual(arg.required, false);
    });
  });
});
