const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('commander.Command.prototype.outputHelp', function() {
  let command;
  let writeSpy;

  beforeEach(function() {
    command = new commander.Command('test');
    writeSpy = sinon.spy();
    command.configureOutput({
      writeOut: writeSpy,
      writeErr: writeSpy
    });
  });

  it('should output help text when called with no arguments', function() {
    command.outputHelp();
    assert(writeSpy.calledOnce);
    const output = writeSpy.firstCall.args[0];
    assert.match(output, /Usage: test/);
  });

  it('should handle contextOptions for custom output', function() {
    const contextOptions = { error: true };
    command.outputHelp(contextOptions);
    assert(writeSpy.calledOnce);
  });

  it('should support deprecated callback style', function() {
    const callback = (help) => `MODIFIED: ${help}`;
    command.outputHelp(callback);
    assert(writeSpy.calledOnce);
    const output = writeSpy.firstCall.args[0];
    assert.match(output, /^MODIFIED: /);
    assert.match(output, /Usage: test/);
  });

  it('should throw when callback returns invalid type', function() {
    const callback = () => 123; // returns number instead of string/Buffer
    assert.throws(() => command.outputHelp(callback), 
      /outputHelp callback must return a string or a Buffer/);
  });

  it('should emit events in correct order', function() {
    const events = [];
    command.on('beforeAllHelp', () => events.push('beforeAllHelp'));
    command.on('beforeHelp', () => events.push('beforeHelp'));
    command.on('afterHelp', () => events.push('afterHelp'));
    command.on('afterAllHelp', () => events.push('afterAllHelp'));

    command.outputHelp();

    assert.deepStrictEqual(events, [
      'beforeAllHelp',
      'beforeHelp',
      'afterHelp',
      'afterAllHelp'
    ]);
  });

  it('should write help information to output stream', function() {
    command.helpInformation = () => 'test help text';
    command.outputHelp();
    assert(writeSpy.calledOnceWithExactly('test help text'));
  });

  it('should handle help option long form emission', function() {
    command.helpOption('-h, --help', 'display help');
    const helpSpy = sinon.spy();
    command.on('help', helpSpy);

    command.outputHelp();
    
    assert(helpSpy.calledOnce);
  });
});
