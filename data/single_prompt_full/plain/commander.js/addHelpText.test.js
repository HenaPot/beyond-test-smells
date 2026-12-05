const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.addHelpText', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command();
  });

  describe('position validation', () => {
    const validPositions = ['beforeAll', 'before', 'after', 'afterAll'];
    const invalidPosition = 'invalidPosition';

    validPositions.forEach((position) => {
      it(`should accept valid position '${position}'`, () => {
        assert.doesNotThrow(() => {
          command.addHelpText(position, 'test text');
        });
      });
    });

    it('should throw error for invalid position', () => {
      assert.throws(() => {
        command.addHelpText(invalidPosition, 'test text');
      }, {
        name: 'Error',
        message: new RegExp(`Unexpected value for position to addHelpText.\\nExpecting one of '${validPositions.join("', '")}'`)
      });
    });
  });

  describe('text handling', () => {
    it('should add static text correctly', () => {
      const testText = 'This is help text';
      let output = '';
      command._writeHelp = (write) => { output = write; };
      
      command.addHelpText('before', testText);
      command.outputHelp();

      assert(output.includes(testText));
    });

    it('should call function text with context', () => {
      const contextReceived = {};
      const textFn = (context) => {
        contextReceived.error = context.error;
        contextReceived.command = context.command;
        return 'Function text';
      };
      let output = '';
      command._writeHelp = (write) => { output = write; };
      
      command.addHelpText('after', textFn);
      command.outputHelp();

      assert.strictEqual(contextReceived.command, command);
      assert.strictEqual(contextReceived.error, false);
      assert(output.includes('Function text'));
    });

    it('should handle error context in function text', () => {
      const testError = new Error('Test error');
      const textFn = ({ error }) => `Error: ${error.message}`;
      let output = '';
      command._writeHelp = (write) => { output = write; };
      
      command.addHelpText('beforeAll', textFn);
      command.outputHelp({ error: testError });

      assert(output.includes(`Error: ${testError.message}`));
    });

    it('should ignore falsy text values', () => {
      const originalHelp = command.helpInformation();
      let output = '';
      command._writeHelp = (write) => { output = write; };
      
      command.addHelpText('afterAll', '');
      command.outputHelp();

      assert.strictEqual(output.trim(), originalHelp.trim());
    });
  });

  describe('chaining', () => {
    it('should return the command instance for chaining', () => {
      const result = command.addHelpText('before', 'test');
      assert.strictEqual(result, command);
    });
  });

  describe('event handling', () => {
    it('should trigger correct help event', () => {
      let eventTriggered = false;
      command.on('beforeHelp', () => {
        eventTriggered = true;
      });
      
      command.addHelpText('before', 'test');
      command.help();

      assert(eventTriggered);
    });
  });
});
