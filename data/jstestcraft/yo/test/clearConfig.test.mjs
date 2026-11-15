const assert = require('assert');
const sinon = require('sinon');
const proxyquire = require('proxyquire');

// Mock modules and dependencies
const inquirer = require('inquirer');
const chalk = require('chalk');
const _ = require('lodash');

const mockGlobalConfig = {
  getAll: sinon.stub().returns({
    'generator-a:1.0.0': {},
    'generator-b:2.0.0': {},
  }),
};

const mockApp = {
  generators: {
    'generator-a': {
      prettyName: 'Generator A',
      namespace: 'namespace-a',
    },
    'generator-b': {
      prettyName: 'Generator B',
      namespace: 'namespace-b',
    },
  },
  conf: {
    get: sinon.stub().returns({
      'namespace-a': 2,
      'namespace-b': 5,
    }),
  },
  adapter: {
    prompt: sinon.stub().resolves({whatNext: 'home'}),
  },
  navigate: sinon.stub(),
};

function namespaceToName(namespace) {
  return namespace.split('-').slice(1).join('-');
}

// Stubbed implementation of the _clearGeneratorConfig function
const _clearGeneratorConfig = sinon.stub();

// Load the module under test with proxied dependencies
const clearConfig = proxyquire('/UT/dataset/yo/lib/routes/clear-config.js', {
  'inquirer': inquirer,
  'chalk': chalk,
  'lodash': _,
  'globalConfig': mockGlobalConfig,
  './clear-generator-config': _clearGeneratorConfig,
});

describe('clear-config', () => {
  afterEach(() => {
    sinon.restore();
  });

  it('should prompt user with choices and navigate home when "home" is selected', async () => {
    mockApp.adapter.prompt.resolves({whatNext: 'home'});
    
    await clearConfig(mockApp);

    assert(mockApp.adapter.prompt.calledOnce);
    assert(mockApp.navigate.calledOnceWith('home'));
    assert(_clearGeneratorConfig.notCalled);
  });

  it('should clear generator config when a specific generator is selected', async () => {
    mockApp.adapter.prompt.resolves({whatNext: 'generator-a:1.0.0'});
    
    await clearConfig(mockApp);

    assert(mockApp.adapter.prompt.calledOnce);
    assert(mockApp.navigate.notCalled);
    assert(_clearGeneratorConfig.calledOnceWith(mockApp, 'generator-a:1.0.0'));
  });

  it('should handle the case where globalConfig.getAll returns an empty object', async () => {
    mockGlobalConfig.getAll.returns({});
    mockApp.adapter.prompt.resolves({whatNext: 'home'});

    await clearConfig(mockApp);

    assert(mockApp.adapter.prompt.calledOnce);
    assert(mockApp.navigate.calledOnceWith('home'));
  });

  it('should include "Clear all" choice when generators exist', async () => {
    mockApp.adapter.prompt.callsFake(async (questions) => {
      const choices = questions[0].choices;
      const clearAllChoice = choices.some(choice => choice.value === '*');
      assert.ok(clearAllChoice, '"Clear all" choice should be present');
      return {whatNext: 'home'};
    });

    await clearConfig(mockApp);
  });

  it('should handle the case where no generators are installed', async () => {
    mockApp.generators = {};
    mockGlobalConfig.getAll.returns({'generator-c:1.0.0': {}});

    mockApp.adapter.prompt.resolves({whatNext: 'home'});

    await clearConfig(mockApp);

    assert(mockApp.adapter.prompt.calledOnce);
    assert(mockApp.navigate.calledOnceWith('home'));
  });

  it('should gracefully handle unexpected errors in prompt', async () => {
    const error = new Error('Unexpected error');
    mockApp.adapter.prompt.rejects(error);

    try {
      await clearConfig(mockApp);
      assert.fail('Expected error was not thrown');
    } catch (err) {
      assert.strictEqual(err, error);
    }
  });
});