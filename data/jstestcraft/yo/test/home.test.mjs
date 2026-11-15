// Import required modules and setup path
const assert = require('assert');
const path = require('path');
const chai = require('chai');
const sinon = require('sinon');
const _ = require('lodash');
const chalk = require('chalk');
const inquirer = require('inquirer');
const { fullname } = require('fullname'); // Assuming fullname is a named export
const appModule = require('/UT/dataset/yo/lib/routes/home.js');

describe('Home Route', function() {
  let app;
  let adapterPromptStub;

  beforeEach(function() {
    // Mock app object
    app = {
      generators: [],
      conf: {
        get: sinon.stub().returns({})
      },
      adapter: {
        prompt: sinon.stub()
      },
      navigate: sinon.stub()
    };

    // Mock globalConfig
    global.globalConfig = {
      hasContent: sinon.stub().returns(false)
    };

    // Mock fullname function
    sinon.stub(fullname, 'name').resolves('Test User');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should add "Clear global config" choice if global config has content', async function() {
    global.globalConfig.hasContent.returns(true);

    await appModule(app);

    const promptCallArg = app.adapter.prompt.firstCall.args[0];
    const choices = promptCallArg.choices.map(choice => choice.value);

    assert.ok(choices.includes('clearConfig'), '"Clear global config" not found in choices');
  });

  it('should not add "Clear global config" choice if global config is empty', async function() {
    global.globalConfig.hasContent.returns(false);

    await appModule(app);

    const promptCallArg = app.adapter.prompt.firstCall.args[0];
    const choices = promptCallArg.choices.map(choice => choice.value);

    assert.ok(!choices.includes('clearConfig'), '"Clear global config" found in choices unexpectedly');
  });

  it('should format generator list correctly', async function() {
    app.generators = [
      { appGenerator: true, prettyName: 'Gen1', namespace: 'gen1', updateAvailable: false },
      { appGenerator: true, prettyName: 'Gen2', namespace: 'gen2', updateAvailable: true },
      { appGenerator: false, prettyName: 'Gen3', namespace: 'gen3', updateAvailable: false }
    ];

    await appModule(app);

    const promptCallArg = app.adapter.prompt.firstCall.args[0];
    const choices = promptCallArg.choices.map(choice => choice.value);

    assert.deepStrictEqual(choices.some(choice => choice.method === 'run' && choice.generator === 'gen1'), true);
    assert.deepStrictEqual(choices.some(choice => choice.method === 'run' && choice.generator === 'gen2'), true);
    assert.ok(promptCallArg.message.includes('Allo Test!'), "Greeting message does not include expected name");
  });

  it('should navigate to the correct route based on user choice', async function() {
    app.adapter.prompt.resolves({ whatNext: { method: 'run', generator: 'gen1' } });

    await appModule(app);

    assert(app.navigate.calledWith('run', 'gen1'));
  });

  it('should handle exit choice correctly', async function() {
    app.adapter.prompt.resolves({ whatNext: 'exit' });

    await appModule(app);

    assert(app.navigate.notCalled, 'Navigate should not be called for exit');
  });

  it('should handle invalid fullname correctly', async function() {
    fullname.name.resolves(null);

    await appModule(app);

    const promptCallArg = app.adapter.prompt.firstCall.args[0];
    assert.ok(promptCallArg.message.includes('\'Allo!'), "Greeting message does not handle null fullname correctly");
  });

  it('should handle empty generator list correctly', async function() {
    app.generators = [];

    await appModule(app);

    const promptCallArg = app.adapter.prompt.firstCall.args[0];
    const choices = promptCallArg.choices.map(choice => choice.value);

    assert.ok(!choices.includes('update'), '"Update your generators" found in choices unexpectedly');
  });

  it('should handle generator with update correctly', async function() {
    app.generators = [
      { appGenerator: true, prettyName: 'Gen1', namespace: 'gen1', updateAvailable: true }
    ];

    await appModule(app);

    const promptCallArg = app.adapter.prompt.firstCall.args[0];
    const choices = promptCallArg.choices;
    const gen1 = choices.find(choice => choice.value.generator === 'gen1');

    assert.ok(gen1.name.includes('♥ Update Available!'), 'Gen1 should have update available indicator');
  });

  it('should handle generator run count properly', async function() {
    app.generators = [
      { appGenerator: true, prettyName: 'Gen1', namespace: 'gen1', updateAvailable: false },
      { appGenerator: true, prettyName: 'Gen2', namespace: 'gen2', updateAvailable: false }
    ];

    app.conf.get.withArgs('generatorRunCount').returns({
      gen1: 10,
      gen2: 5
    });

    await appModule(app);

    const promptCallArg = app.adapter.prompt.firstCall.args[0];
    const choices = promptCallArg.choices.filter(choice => choice.method === 'run');

    assert.strictEqual(choices[0].value.generator, 'gen1', 'Gen1 should be listed before Gen2 based on run count');
  });
});