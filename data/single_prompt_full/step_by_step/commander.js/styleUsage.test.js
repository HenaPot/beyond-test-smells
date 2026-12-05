const assert = require('node:assert');
const commander = require('commander');
const sinon = require('sinon');

describe('Help.prototype.styleUsage', function() {
  let helpInstance;
  let styleOptionTextStub;
  let styleSubcommandStub;
  let styleArgumentStub;
  let styleCommandStub;

  beforeEach(function() {
    helpInstance = new commander.Help();
    
    // Stub all the style methods to return predictable values
    styleOptionTextStub = sinon.stub(helpInstance, 'styleOptionText')
      .callsFake(text => `OPTION(${text})`);
    styleSubcommandStub = sinon.stub(helpInstance, 'styleSubcommandText')
      .callsFake(text => `SUBCOMMAND(${text})`);
    styleArgumentStub = sinon.stub(helpInstance, 'styleArgumentText')
      .callsFake(text => `ARG(${text})`);
    styleCommandStub = sinon.stub(helpInstance, 'styleCommandText')
      .callsFake(text => `CMD(${text})`);
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should handle full usage string with all part types', function() {
    const input = 'cmd sub [options] [command] <required> [optional]';
    const result = helpInstance.styleUsage(input);
    
    assert.strictEqual(
      result,
      'CMD(cmd) CMD(sub) OPTION([options]) SUBCOMMAND([command]) ARG(<required>) ARG([optional])'
    );
    
    sinon.assert.calledOnce(styleOptionTextStub.withArgs('[options]'));
    sinon.assert.calledOnce(styleSubcommandStub.withArgs('[command]'));
    sinon.assert.calledTwice(styleArgumentStub);
    sinon.assert.calledTwice(styleCommandStub);
  });

  it('should handle empty string', function() {
    const result = helpInstance.styleUsage('');
    assert.strictEqual(result, '');
    sinon.assert.notCalled(styleOptionTextStub);
    sinon.assert.notCalled(styleSubcommandStub);
    sinon.assert.notCalled(styleArgumentStub);
    sinon.assert.notCalled(styleCommandStub);
  });

  it('should handle single command', function() {
    const result = helpInstance.styleUsage('command');
    assert.strictEqual(result, 'CMD(command)');
    sinon.assert.calledOnce(styleCommandStub);
    sinon.assert.notCalled(styleOptionTextStub);
    sinon.assert.notCalled(styleSubcommandStub);
    sinon.assert.notCalled(styleArgumentStub);
  });

  it('should handle multiple spaces between words', function() {
    const result = helpInstance.styleUsage('cmd  sub  [options]');
    assert.strictEqual(result, 'CMD(cmd) CMD(sub) OPTION([options])');
  });

  it('should style different argument types correctly', function() {
    const result = helpInstance.styleUsage('[opt] <req>');
    assert.strictEqual(result, 'ARG([opt]) ARG(<req>)');
    sinon.assert.notCalled(styleCommandStub);
    sinon.assert.notCalled(styleSubcommandStub);
    sinon.assert.notCalled(styleOptionTextStub);
    sinon.assert.calledTwice(styleArgumentStub);
  });

  it('should not style special-looking words unless they start with [ or <', function() {
    const result = helpInstance.styleUsage('options> command]');
    assert.strictEqual(result, 'CMD(options>) CMD(command])');
    sinon.assert.calledTwice(styleCommandStub);
    sinon.assert.notCalled(styleArgumentStub);
  });
});
