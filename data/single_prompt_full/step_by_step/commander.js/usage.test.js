const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.usage', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  describe('when getting usage', function() {
    it('should return stored usage string when set', function() {
      command._usage = 'custom usage';
      assert.strictEqual(command.usage(), 'custom usage');
    });

    it('should generate "[options]" when options exist', function() {
      command.option('-f, --flag');
      assert.strictEqual(command.usage(), '[options]');
    });

    it('should generate "[options]" when help is enabled', function() {
      command._helpOption = true;
      assert.strictEqual(command.usage(), '[options]');
    });

    it('should generate "[command]" when subcommands exist', function() {
      command.command('sub');
      assert.strictEqual(command.usage(), '[command]');
    });

    it('should generate argument names when arguments exist', function() {
      command.argument('<file>');
      assert.strictEqual(command.usage(), 'file');
    });

    it('should combine multiple parts with spaces', function() {
      command.option('-f, --flag');
      command.command('sub');
      command.argument('<file>');
      assert.strictEqual(command.usage(), '[options] [command] file');
    });

    it('should return empty string when nothing to show', function() {
      command._helpOption = false;
      assert.strictEqual(command.usage(), '');
    });
  });

  describe('when setting usage', function() {
    it('should store the provided string', function() {
      command.usage('custom usage');
      assert.strictEqual(command._usage, 'custom usage');
    });

    it('should return command instance', function() {
      assert.strictEqual(command.usage('custom'), command);
    });

    it('should overwrite previous usage string', function() {
      command.usage('first');
      command.usage('second');
      assert.strictEqual(command._usage, 'second');
    });

    it('should handle empty string', function() {
      command.usage('');
      assert.strictEqual(command._usage, '');
    });
  });
});
