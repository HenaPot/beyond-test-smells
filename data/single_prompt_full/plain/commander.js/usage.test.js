const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.usage', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command();
  });

  describe('when no usage string is set', () => {
    it('should return empty string when command has no arguments or options', () => {
      assert.strictEqual(command.usage(), '');
    });

    it('should include [options] when command has options', () => {
      command.option('-f, --foo', 'foo option');
      assert.strictEqual(command.usage(), '[options]');
    });

    it('should include [command] when command has subcommands', () => {
      command.command('sub');
      assert.strictEqual(command.usage(), '[command]');
    });

    it('should include argument names when command has arguments', () => {
      command.argument('<file>');
      assert.strictEqual(command.usage(), 'file');
    });

    it('should combine all parts in correct order', () => {
      command
        .option('-f, --foo', 'foo option')
        .command('sub')
        .argument('<file>')
        .argument('[output]');
      assert.strictEqual(command.usage(), '[options] [command] file output');
    });
  });

  describe('when usage string is set', () => {
    it('should return the set usage string', () => {
      const expected = 'custom usage string';
      command.usage(expected);
      assert.strictEqual(command.usage(), expected);
    });

    it('should return the command instance for method chaining', () => {
      const result = command.usage('custom');
      assert.strictEqual(result, command);
    });

    it('should override generated usage string', () => {
      command
        .option('-f, --foo', 'foo option')
        .command('sub')
        .usage('custom');
      assert.strictEqual(command.usage(), 'custom');
    });
  });
});
