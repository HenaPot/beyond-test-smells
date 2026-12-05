const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.summary', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should return undefined when no summary is set', function() {
    assert.strictEqual(command.summary(), undefined);
  });

  it('should return the command instance when setting a summary', function() {
    const result = command.summary('test summary');
    assert.strictEqual(result, command);
  });

  it('should return the set summary when getting after setting', function() {
    const summaryText = 'test summary';
    command.summary(summaryText);
    assert.strictEqual(command.summary(), summaryText);
  });

  it('should overwrite previous summary when setting a new one', function() {
    command.summary('first summary');
    command.summary('second summary');
    assert.strictEqual(command.summary(), 'second summary');
  });

  it('should handle empty string as summary', function() {
    command.summary('');
    assert.strictEqual(command.summary(), '');
  });

  it('should handle non-string values by converting them to strings', function() {
    command.summary(123);
    assert.strictEqual(command.summary(), '123');
    
    command.summary(null);
    assert.strictEqual(command.summary(), 'null');
    
    command.summary({ toString: () => 'custom object' });
    assert.strictEqual(command.summary(), 'custom object');
  });
});
