const assert = require('assert');
const commander = require('commander');

describe('Command.aliases()', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command('test');
  });

  describe('getter mode', function() {
    it('should return empty array when no aliases set', function() {
      assert.deepStrictEqual(command.aliases(), []);
    });

    it('should return array of aliases when aliases exist', function() {
      command.alias('a');
      command.alias('b');
      assert.deepStrictEqual(command.aliases(), ['a', 'b']);
    });
  });

  describe('setter mode', function() {
    it('should add multiple aliases', function() {
      command.aliases(['x', 'y']);
      assert.deepStrictEqual(command.aliases(), ['x', 'y']);
    });

    it('should chain command object', function() {
      const result = command.aliases(['x']);
      assert.strictEqual(result, command);
    });

    it('should handle empty array input', function() {
      command.aliases([]);
      assert.deepStrictEqual(command.aliases(), []);
    });

    it('should throw when non-array passed', function() {
      assert.throws(() => command.aliases('invalid'), /TypeError/);
    });

    it('should combine with existing aliases', function() {
      command.alias('a');
      command.aliases(['b']);
      assert.deepStrictEqual(command.aliases(), ['a', 'b']);
    });
  });
});
