const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('Command.prototype.outputHelp', () => {
  let command;
  let writeStub;
  let emitSpy;

  beforeEach(() => {
    command = new commander.Command('test');
    writeStub = sinon.stub().returns(undefined);
    emitSpy = sinon.spy(command, 'emit');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should output help text with default options', () => {
    const contextOptions = { write: writeStub };
    command.outputHelp(contextOptions);

    assert.ok(writeStub.calledOnce);
    const helpText = writeStub.args[0][0];
    assert.match(helpText, /^Usage: test/);
    assert.ok(emitSpy.calledWith('beforeHelp'));
    assert.ok(emitSpy.calledWith('afterHelp'));
  });

  it('should support deprecated callback function', () => {
    const callback = (helpText) => `Modified: ${helpText}`;
    const writeStub = sinon.stub();
    command.outputHelp(callback, { write: writeStub });

    assert.ok(writeStub.calledOnce);
    const output = writeStub.args[0][0];
    assert.match(output, /^Modified: Usage: test/);
  });

  it('should throw error when deprecated callback returns invalid type', () => {
    const callback = () => 123;
    assert.throws(
      () => command.outputHelp(callback),
      /outputHelp callback must return a string or a Buffer/
    );
  });

  it('should emit events in correct order', () => {
    const parentCommand = new commander.Command('parent');
    parentCommand.addCommand(command);
    const parentEmitSpy = sinon.spy(parentCommand, 'emit');

    const contextOptions = { write: writeStub };
    command.outputHelp(contextOptions);

    // Check event order
    assert.ok(parentEmitSpy.calledBefore(emitSpy));
    assert.ok(parentEmitSpy.calledWith('beforeAllHelp'));
    assert.ok(emitSpy.calledWith('beforeHelp'));
    assert.ok(emitSpy.calledWith('afterHelp'));
    assert.ok(parentEmitSpy.calledWith('afterAllHelp'));
  });

  it('should use error stream when specified', () => {
    const errorStub = sinon.stub().returns(false);
    const contextOptions = { write: writeStub, error: errorStub };
    command.outputHelp(contextOptions);

    assert.ok(writeStub.calledOnce);
    assert.ok(emitSpy.calledWith('beforeHelp', sinon.match({ error: errorStub })));
  });

  it('should emit deprecated help option event if defined', () => {
    command.helpOption('-h, --help', 'display help');
    const contextOptions = { write: writeStub };
    command.outputHelp(contextOptions);

    assert.ok(emitSpy.calledWith('--help'));
  });
});
