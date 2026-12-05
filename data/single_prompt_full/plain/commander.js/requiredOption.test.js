const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.requiredOption', () => {
  it('should create a required option with just flags and description', () => {
    const program = new commander.Command();
    program.requiredOption('-f, --file <file>', 'input file');

    assert.strictEqual(program.options.length, 1);
    const option = program.options[0];
    assert.strictEqual(option.flags, '-f, --file <file>');
    assert.strictEqual(option.description, 'input file');
    assert.strictEqual(option.mandatory, true);
    assert.strictEqual(option.optional, false);
  });

  it('should create a required option with parseArg function', () => {
    const program = new commander.Command();
    const parseArg = (value) => parseInt(value);
    program.requiredOption('-n, --number <num>', 'number value', parseArg);

    assert.strictEqual(program.options.length, 1);
    const option = program.options[0];
    assert.strictEqual(option.flags, '-n, --number <num>');
    assert.strictEqual(option.description, 'number value');
    assert.strictEqual(option.parseArg, parseArg);
    assert.strictEqual(option.mandatory, true);
  });

  it('should create a required option with defaultValue', () => {
    const program = new commander.Command();
    program.requiredOption('-p, --port <port>', 'port number', 8080);

    assert.strictEqual(program.options.length, 1);
    const option = program.options[0];
    assert.strictEqual(option.flags, '-p, --port <port>');
    assert.strictEqual(option.description, 'port number');
    assert.strictEqual(option.defaultValue, 8080);
    assert.strictEqual(option.mandatory, true);
  });

  it('should create a required option with parseArg and defaultValue', () => {
    const program = new commander.Command();
    const parseArg = (value) => value.toUpperCase();
    program.requiredOption('-m, --mode <mode>', 'operation mode', parseArg, 'DEV');

    assert.strictEqual(program.options.length, 1);
    const option = program.options[0];
    assert.strictEqual(option.flags, '-m, --mode <mode>');
    assert.strictEqual(option.description, 'operation mode');
    assert.strictEqual(option.parseArg, parseArg);
    assert.strictEqual(option.defaultValue, 'DEV');
    assert.strictEqual(option.mandatory, true);
  });

  it('should throw error when required option is missing', () => {
    const program = new commander.Command();
    program.requiredOption('-r, --required <value>', 'required field');

    assert.throws(
      () => program.parse(['node', 'test']),
      { code: 'commander.missingMandatoryOptionValue' }
    );
  });
});
