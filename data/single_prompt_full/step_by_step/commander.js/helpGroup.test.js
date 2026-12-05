const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.helpGroup', function() {
  beforeEach(function() {
    this.command = new commander.Command('test');
  });

  describe('getter behavior (no arguments)', function() {
    it('should return empty string when help group not set', function() {
      const result = this.command.helpGroup();
      assert.strictEqual(result, '');
    });

    it('should return current help group when set', function() {
      const expected = 'Group Heading';
      this.command.helpGroup(expected);
      const result = this.command.helpGroup();
      assert.strictEqual(result, expected);
    });
  });

  describe('setter behavior (with argument)', function() {
    it('should store the help group heading', function() {
      const heading = 'New Group';
      this.command.helpGroup(heading);
      assert.strictEqual(this.command._helpGroupHeading, heading);
    });

    it('should return the command instance for chaining', function() {
      const result = this.command.helpGroup('Group');
      assert.strictEqual(result, this.command);
    });

    it('should handle falsy values', function() {
      this.command.helpGroup(null);
      assert.strictEqual(this.command.helpGroup(), null);

      this.command.helpGroup(0);
      assert.strictEqual(this.command.helpGroup(), 0);

      this.command.helpGroup('');
      assert.strictEqual(this.command.helpGroup(), '');
    });

    it('should handle undefined as getter', function() {
      this.command.helpGroup('Group');
      const result = this.command.helpGroup(undefined);
      assert.strictEqual(result, 'Group');
    });
  });

  it('should support method chaining', function() {
    const result = this.command
      .helpGroup('Group 1')
      .helpGroup('Group 2')
      .helpGroup();
    assert.strictEqual(result, 'Group 2');
  });
});
