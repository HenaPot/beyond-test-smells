const assert = require('node:assert');
const commander = require('commander');
const { describe, it } = require('mocha');

describe('commander.Command.prototype.requiredOption', () => {
  it('should throw when required option is missing', () => {
    const program = new commander.Command();
    program.requiredOption('-f, --file <file>', 'input file');
    
    assert.throws(
      () => program.parse(['node', 'test']),
      { message: /required option/i }
    );
  });

  it('should accept valid required option', () => {
    const program = new commander.Command();
    program.requiredOption('-f, --file <file>', 'input file');
    
    program.parse(['node', 'test', '--file', 'data.txt']);
    assert.strictEqual(program.opts().file, 'data.txt');
  });

  it('should work with different flag formats', () => {
    const program = new commander.Command();
    program
      .requiredOption('-f <file>', 'short flag')
      .requiredOption('--file <file>', 'long flag')
      .requiredOption('-f, --file <file>', 'combined flags');
    
    program.parse(['node', 'test', '-f', 'data.txt', '--file', 'log.txt']);
    const options = program.opts();
    assert.strictEqual(options.f, 'data.txt');
    assert.strictEqual(options.file, 'log.txt');
  });

  it('should handle parseArg function', () => {
    const program = new commander.Command();
    const parseNumber = (value) => parseInt(value, 10);
    program.requiredOption('-n <number>', 'count', parseNumber);
    
    program.parse(['node', 'test', '-n', '42']);
    assert.strictEqual(program.opts().n, 42);
  });

  it('should ignore defaultValue since option is required', () => {
    const program = new commander.Command();
    program.requiredOption('-c, --color <color>', 'color', 'red');
    
    assert.throws(
      () => program.parse(['node', 'test']),
      { message: /required option/i }
    );
  });

  it('should maintain chainability', () => {
    const program = new commander.Command();
    const result = program.requiredOption('-t, --test', 'test mode');
    
    assert.strictEqual(result, program);
  });

  it('should throw on invalid flag format', () => {
    const program = new commander.Command();
    
    assert.throws(
      () => program.requiredOption('invalid', 'description'),
      { message: /flag/ }
    );
  });

  it('should throw when parseArg fails', () => {
    const program = new commander.Command();
    const parseDate = (value) => {
      const date = new Date(value);
      if (isNaN(date.getTime())) throw new Error('invalid date');
      return date;
    };
    program.requiredOption('-d, --date <date>', 'event date', parseDate);
    
    assert.throws(
      () => program.parse(['node', 'test', '-d', 'invalid']),
      { message: /invalid date/ }
    );
  });
});
