const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.parseOptions', () => {
  let cmd;

  beforeEach(() => {
    cmd = new commander.Command();
  });

  it('should parse simple options and operands', () => {
    cmd
      .option('-f, --foo', 'foo flag')
      .option('-b, --bar <value>', 'required value')
      .option('-o, --optional [value]', 'optional value');

    const result = cmd.parseOptions(['-f', '--bar', 'barValue', 'operand1']);
    assert.deepStrictEqual(result.operands, ['operand1']);
    assert.deepStrictEqual(result.unknown, []);
  });

  it('should handle unknown options', () => {
    cmd.option('--known', 'known option');
    const result = cmd.parseOptions(['--unknown', 'value']);
    assert.deepStrictEqual(result.operands, []);
    assert.deepStrictEqual(result.unknown, ['--unknown', 'value']);
  });

  it('should parse flags with combined short options', () => {
    cmd
      .option('-a', 'a flag')
      .option('-b', 'b flag')
      .option('-c', 'c flag');
    const result = cmd.parseOptions(['-abc']);
    assert.deepStrictEqual(result.operands, []);
    assert.deepStrictEqual(result.unknown, []);
  });

  it('should handle -- to end option parsing', () => {
    cmd.option('--foo', 'foo flag');
    const result = cmd.parseOptions(['--foo', '--', '--bar']);
    assert.deepStrictEqual(result.operands, ['--bar']);
    assert.deepStrictEqual(result.unknown, []);
  });

  it('should parse long options with equals', () => {
    cmd.option('--foo <value>', 'required value');
    const result = cmd.parseOptions(['--foo=bar']);
    assert.deepStrictEqual(result.operands, []);
    assert.deepStrictEqual(result.unknown, []);
  });

  it('should handle optional option values', () => {
    cmd.option('--foo [value]', 'optional value');
    const result1 = cmd.parseOptions(['--foo']);
    const result2 = cmd.parseOptions(['--foo', 'value']);
    assert.deepStrictEqual(result1.operands, []);
    assert.deepStrictEqual(result1.unknown, []);
    assert.deepStrictEqual(result2.operands, []);
    assert.deepStrictEqual(result2.unknown, []);
  });

  it('should handle variadic options', () => {
    cmd.option('--foo <values...>', 'variadic values');
    const result = cmd.parseOptions(['--foo', 'a', 'b', 'c']);
    assert.deepStrictEqual(result.operands, []);
    assert.deepStrictEqual(result.unknown, []);
  });

  it('should handle negative numbers', () => {
    cmd.option('--port <n>', 'port number');
    const result1 = cmd.parseOptions(['--port', '-123']);
    assert.deepStrictEqual(result1.operands, []);
    assert.deepStrictEqual(result1.unknown, []);

    // Negative number as operand when no option expects it
    const result2 = cmd.parseOptions(['-123']);
    assert.deepStrictEqual(result2.operands, ['-123']);
    assert.deepStrictEqual(result2.unknown, []);
  });

  it('should handle command with subcommands', () => {
    const subCmd = cmd.command('sub').option('--sub-opt', 'sub option');
    const result = cmd.parseOptions(['sub', '--sub-opt', 'arg']);
    assert.deepStrictEqual(result.operands, ['sub']);
    assert.deepStrictEqual(result.unknown, ['--sub-opt', 'arg']);
  });

  it('should handle passThroughOptions', () => {
    cmd._passThroughOptions = true;
    cmd.option('--foo', 'foo flag');
    const result = cmd.parseOptions(['--foo', 'operand', '--bar']);
    assert.deepStrictEqual(result.operands, ['--foo', 'operand', '--bar']);
    assert.deepStrictEqual(result.unknown, []);
  });

  it('should handle positionalOptions', () => {
    cmd._enablePositionalOptions = true;
    const subCmd = cmd.command('sub').option('--sub-opt', 'sub option');
    const result = cmd.parseOptions(['sub', '--sub-opt', 'arg']);
    assert.deepStrictEqual(result.operands, ['sub']);
    assert.deepStrictEqual(result.unknown, ['--sub-opt', 'arg']);
  });

  it('should handle missing required option argument', () => {
    cmd.option('--foo <value>', 'required value');
    assert.throws(() => {
      cmd.parseOptions(['--foo']);
    }, /error: option '--foo <value>' argument missing/);
  });

  it('should handle help command specially', () => {
    cmd.command('help', 'display help');
    const result = cmd.parseOptions(['help', '--verbose']);
    assert.deepStrictEqual(result.operands, ['help', '--verbose']);
    assert.deepStrictEqual(result.unknown, []);
  });
});
