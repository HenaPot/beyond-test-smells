const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('commander.Command.prototype.addHelpText', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command('test');
  });

  describe('position validation', function() {
    it('should accept valid positions', function() {
      const validPositions = ['beforeAll', 'before', 'after', 'afterAll'];
      validPositions.forEach(position => {
        assert.doesNotThrow(() => command.addHelpText(position, 'text'));
      });
    });

    it('should throw error for invalid position', function() {
      assert.throws(
        () => command.addHelpText('invalid', 'text'),
        /Unexpected value for position to addHelpText/
      );
    });
  });

  describe('text handling', function() {
    it('should output string text', function() {
      const writeSpy = sinon.spy();
      command.on('beforeHelp', ({ write }) => write('test\n'));
      command.addHelpText('before', 'test text');
      command.emit('beforeHelp', { write: writeSpy });
      assert(writeSpy.calledWith('test text\n'));
    });

    it('should call function text with context', function() {
      const mockText = sinon.stub().returns('func text');
      const context = { error: 'err', command: { name: 'test' } };
      const writeSpy = sinon.spy();
      
      command.addHelpText('after', mockText);
      command.emit('afterHelp', { ...context, write: writeSpy });
      
      assert(mockText.calledWith(context));
      assert(writeSpy.calledWith('func text\n'));
    });

    it('should ignore falsy string', function() {
      const writeSpy = sinon.spy();
      command.addHelpText('beforeAll', '');
      command.emit('beforeAllHelp', { write: writeSpy });
      assert(writeSpy.notCalled);
    });

    it('should ignore function returning falsy', function() {
      const writeSpy = sinon.spy();
      command.addHelpText('afterAll', () => null);
      command.emit('afterAllHelp', { write: writeSpy });
      assert(writeSpy.notCalled);
    });
  });

  describe('chainability', function() {
    it('should return command instance', function() {
      const result = command.addHelpText('before', 'text');
      assert.strictEqual(result, command);
    });
  });

  describe('event triggering', function() {
    it('should register correct event for each position', function() {
      const positions = {
        beforeAll: 'beforeAllHelp',
        before: 'beforeHelp',
        after: 'afterHelp',
        afterAll: 'afterAllHelp'
      };

      Object.entries(positions).forEach(([position, event]) => {
        const spy = sinon.spy();
        command.on(event, spy);
        command.addHelpText(position, 'text');
        command.emit(event, { write: () => {} });
        assert(spy.calledOnce);
      });
    });
  });
});
