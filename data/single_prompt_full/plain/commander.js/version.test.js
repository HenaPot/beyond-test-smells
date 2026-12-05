const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('Command.prototype.version', () => {
  let command;
  let writeOutStub;
  let exitStub;

  beforeEach(() => {
    command = new commander.Command();
    writeOutStub = sinon.stub(command._outputConfiguration, 'writeOut');
    exitStub = sinon.stub(command, '_exit');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should return the current version when called with no arguments', () => {
    command._version = '1.0.0';
    const result = command.version();
    assert.strictEqual(result, '1.0.0');
  });

  it('should set the version and return the command instance', () => {
    const result = command.version('1.2.3');
    assert.strictEqual(command._version, '1.2.3');
    assert.strictEqual(result, command);
  });

  it('should create a version option with default flags and description', () => {
    command.version('1.0.0');
    const option = command.options[0];
    assert.strictEqual(option.flags, '-V, --version');
    assert.strictEqual(option.description, 'output the version number');
  });

  it('should create a version option with custom flags and description', () => {
    command.version('1.0.0', '-v, --version-info', 'show version info');
    const option = command.options[0];
    assert.strictEqual(option.flags, '-v, --version-info');
    assert.strictEqual(option.description, 'show version info');
  });

  it('should set _versionOptionName with the attribute name of the version option', () => {
    command.version('1.0.0');
    const option = command.options[0];
    assert.strictEqual(command._versionOptionName, option.attributeName());
  });

  it('should output version and exit when version option is triggered', () => {
    const versionStr = '2.3.4';
    command.version(versionStr);
    
    // Simulate the version option being triggered
    const option = command.options[0];
    command.emit(`option:${option.name()}`);
    
    sinon.assert.calledOnceWithExactly(writeOutStub, `${versionStr}\n`);
    sinon.assert.calledOnceWithExactly(exitStub, 0, 'commander.version', versionStr);
  });

  it('should not register multiple version options', () => {
    command.version('1.0.0');
    command.version('2.0.0');
    assert.strictEqual(command.options.length, 1);
    assert.strictEqual(command._version, '2.0.0');
  });
});
