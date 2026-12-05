const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('Command.prototype.help', () => {
  let command;
  let exitStub;
  let outputHelpStub;

  beforeEach(() => {
    command = new commander.Command();
    exitStub = sinon.stub(command, '_exit');
    outputHelpStub = sinon.stub(command, 'outputHelp');
  });

  afterEach(() => {
    sinon.restore();
    process.exitCode = undefined;
  });

  it('should call outputHelp with contextOptions', () => {
    const contextOptions = { someOption: true };
    command.help(contextOptions);
    sinon.assert.calledOnceWithExactly(outputHelpStub, contextOptions);
  });

  it('should exit with code 0 when no error in contextOptions', () => {
    const contextOptions = { error: false };
    command.help(contextOptions);
    sinon.assert.calledWith(exitStub, 0, 'commander.help', '(outputHelp)');
  });

  it('should exit with code 1 when error in contextOptions', () => {
    const contextOptions = { error: true };
    command.help(contextOptions);
    sinon.assert.calledWith(exitStub, 1, 'commander.help', '(outputHelp)');
  });

  it('should use process.exitCode when set', () => {
    process.exitCode = 2;
    command.help();
    sinon.assert.calledWith(exitStub, 2, 'commander.help', '(outputHelp)');
  });

  it('should override process.exitCode with error context', () => {
    process.exitCode = 0;
    const contextOptions = { error: true };
    command.help(contextOptions);
    sinon.assert.calledWith(exitStub, 1, 'commander.help', '(outputHelp)');
  });

  it('should handle function contextOptions without error', () => {
    const contextOptions = () => {};
    command.help(contextOptions);
    sinon.assert.calledWith(exitStub, 0, 'commander.help', '(outputHelp)');
  });

  it('should handle undefined contextOptions', () => {
    command.help();
    sinon.assert.calledWith(exitStub, 0, 'commander.help', '(outputHelp)');
  });
});
