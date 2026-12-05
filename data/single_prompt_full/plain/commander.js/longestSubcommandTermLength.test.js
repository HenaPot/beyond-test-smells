const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('commander.Help.prototype.longestSubcommandTermLength', () => {
  let Help;
  let helpInstance;
  let helperMock;
  let command;

  beforeEach(() => {
    Help = commander.Help.prototype;
    helpInstance = new commander.Help();
    helperMock = {
      visibleCommands: sinon.stub(),
      styleSubcommandTerm: sinon.stub(),
      subcommandTerm: sinon.stub()
    };
    command = new commander.Command('test');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should return 0 when no visible commands', () => {
    helperMock.visibleCommands.returns([]);
    const result = helpInstance.longestSubcommandTermLength(command, helperMock);
    assert.strictEqual(result, 0);
  });

  it('should return the length of a single command', () => {
    helperMock.visibleCommands.returns([{ name: 'subcommand1' }]);
    helperMock.subcommandTerm.withArgs({ name: 'subcommand1' }).returns('subcommand1');
    helperMock.styleSubcommandTerm.withArgs('subcommand1').returns('subcommand1');
    
    sinon.stub(helpInstance, 'displayWidth').withArgs('subcommand1').returns(10);
    
    const result = helpInstance.longestSubcommandTermLength(command, helperMock);
    assert.strictEqual(result, 10);
  });

  it('should return the longest length among multiple commands', () => {
    helperMock.visibleCommands.returns([
      { name: 'short' },
      { name: 'medium-length' },
      { name: 'very-long-subcommand-name' }
    ]);
    
    helperMock.subcommandTerm.withArgs({ name: 'short' }).returns('short');
    helperMock.subcommandTerm.withArgs({ name: 'medium-length' }).returns('medium-length');
    helperMock.subcommandTerm.withArgs({ name: 'very-long-subcommand-name' }).returns('very-long-subcommand-name');
    
    helperMock.styleSubcommandTerm.withArgs('short').returns('short');
    helperMock.styleSubcommandTerm.withArgs('medium-length').returns('medium-length');
    helperMock.styleSubcommandTerm.withArgs('very-long-subcommand-name').returns('very-long-subcommand-name');
    
    sinon.stub(helpInstance, 'displayWidth')
      .withArgs('short').returns(5)
      .withArgs('medium-length').returns(12)
      .withArgs('very-long-subcommand-name').returns(21);
    
    const result = helpInstance.longestSubcommandTermLength(command, helperMock);
    assert.strictEqual(result, 21);
  });

  it('should handle styled command terms correctly', () => {
    helperMock.visibleCommands.returns([{ name: 'styled' }]);
    helperMock.subcommandTerm.withArgs({ name: 'styled' }).returns('styled');
    helperMock.styleSubcommandTerm.withArgs('styled').returns('\x1B[1mstyled\x1B[22m');
    
    sinon.stub(helpInstance, 'displayWidth')
      .withArgs('\x1B[1mstyled\x1B[22m').returns(6); // should ignore ANSI codes
    
    const result = helpInstance.longestSubcommandTermLength(command, helperMock);
    assert.strictEqual(result, 6);
  });
});
