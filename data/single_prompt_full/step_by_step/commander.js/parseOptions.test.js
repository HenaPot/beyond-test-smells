const assert = require('assert');
const commander = require('commander');
const { EventEmitter } = require('events');

describe('commander.Command.prototype.parseOptions', () => {
  let command;
  
  beforeEach(() => {
    command = new commander.Command();
    // Make it an EventEmitter for testing events
    command.__proto__ = Object.assign({}, commander.Command.prototype, EventEmitter.prototype);
  });

  it('should parse empty arguments', () => {
    const result = command.parseOptions([]);
    assert.deepStrictEqual(result, { operands: [], unknown: [] });
  });

  it('should parse operands', () => {
    const result = command.parseOptions(['file1', 'file2']);
    assert.deepStrictEqual(result, { operands: ['file1', 'file2'], unknown: [] });
  });

  it('should parse boolean flags', () => {
    command.option('-v, --verbose');
    let emittedValue;
    command.on('option:verbose', () => { emittedValue = true; });

    const result = command.parseOptions(['-v']);
    assert.deepStrictEqual(result, { operands: [], unknown: [] });
    assert.strictEqual(emittedValue, true);
  });

  it('should parse required option values', () => {
    command.option('-f, --file <file>', 'input file');
    let emittedValue;
    command.on('option:file', (value) => { emittedValue = value; });

    const result = command.parseOptions(['-f', 'data.txt']);
    assert.deepStrictEqual(result, { operands: [], unknown: [] });
    assert.strictEqual(emittedValue, 'data.txt');
  });

  it('should throw on missing required value', () => {
    command.option('-f, --file <file>', 'input file');
    assert.throws(
      () => command.parseOptions(['-f']),
      /error: option '-f, --file <file>' argument missing/
    );
  });

  it('should parse optional option values', () => {
    command.option('-p, --port [port]', 'port number');
    let emittedValue;
    command.on('option:port', (value) => { emittedValue = value; });

    const result = command.parseOptions(['-p', '8080']);
    assert.deepStrictEqual(result, { operands: [], unknown: [] });
    assert.strictEqual(emittedValue, '8080');
  });

  it('should handle missing optional values', () => {
    command.option('-p, --port [port]');
    let emittedValue;
    command.on('option:port', (value) => { emittedValue = value; });

    command.parseOptions(['-p']);
    assert.strictEqual(emittedValue, null);
  });

  it('should parse combined short options', () => {
    command.option('-a').option('-b').option('-c');
    const emitted = [];
    command.on('option:a', () => emitted.push('a'));
    command.on('option:b', () => emitted.push('b'));

    const result = command.parseOptions(['-ab']);
    assert.deepStrictEqual(result, { operands: [], unknown: ['-c'] });
    assert.deepStrictEqual(emitted, ['a', 'b']);
  });

  it('should parse options with equals', () => {
    command.option('--file <file>');
    let emittedValue;
    command.on('option:file', (value) => { emittedValue = value; });

    const result = command.parseOptions(['--file=data.txt']);
    assert.deepStrictEqual(result, { operands: [], unknown: [] });
    assert.strictEqual(emittedValue, 'data.txt');
  });

  it('should handle unknown options', () => {
    const result = command.parseOptions(['-x', '--unknown', 'file']);
    assert.deepStrictEqual(result, { operands: [], unknown: ['-x', '--unknown', 'file'] });
  });

  it('should handle -- terminator', () => {
    const result = command.parseOptions(['--', '-a', '--', 'file']);
    assert.deepStrictEqual(result, { operands: ['-a', '--', 'file'], unknown: [] });
  });

  it('should handle negative numbers as operands when no numeric options', () => {
    const result = command.parseOptions(['-123', '--', '-456']);
    assert.deepStrictEqual(result, { operands: ['-123'], unknown: [] });
  });

  it('should handle negative numbers as options when numeric options exist', () => {
    command.option('-1');
    const result = command.parseOptions(['-123']);
    assert.deepStrictEqual(result, { operands: [], unknown: ['-123'] });
  });

  it('should handle variadic options', () => {
    command.option('-f <files...>');
    const collected = [];
    command.on('option:f', (value) => collected.push(value));

    const result = command.parseOptions(['-f', 'a.txt', 'b.txt', '-x']);
    assert.deepStrictEqual(result, { operands: [], unknown: ['-x'] });
    assert.deepStrictEqual(collected, ['a.txt', 'b.txt']);
  });

  it('should handle positional options mode', () => {
    command._enablePositionalOptions = true;
    command.command('sub');
    
    const result = command.parseOptions(['sub', '--option', 'arg']);
    assert.deepStrictEqual(result, { operands: ['sub'], unknown: ['--option', 'arg'] });
  });

  it('should handle pass-through options mode', () => {
    command._passThroughOptions = true;
    command.option('-a');
    
    const result = command.parseOptions(['arg', '-a']);
    assert.deepStrictEqual(result, { operands: ['arg', '-a'], unknown: [] });
  });
});
