// Import necessary modules
const assert = require('assert');
const sinon = require('sinon');
const proxyquire = require('proxyquire');
const { describe, it, beforeEach, afterEach } = require('mocha');

// Setup path and import the module under test
const helpModulePath = '/UT/dataset/yo/lib/routes/help.js';

// Mock dependencies
let openMock, appMock, navigateMock;

const loadHelpModule = () => {
  return proxyquire(helpModulePath, {
    'open': openMock,
  });
};

// Helper function to reset mocks
const resetMocks = () => {
  openMock = sinon.stub();
  navigateMock = sinon.stub();
  appMock = {
    adapter: {
      prompt: sinon.stub()
    },
    navigate: navigateMock
  };
};

describe('Help Route Tests', () => {
  beforeEach(() => {
    resetMocks();
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should open the documentation link when selected', async () => {
    // Setup the prompt to resolve with a specific answer
    appMock.adapter.prompt.resolves({ whereTo: 'http://yeoman.io/learning/' });

    // Load module and execute the exported function
    const helpFunc = loadHelpModule();
    await helpFunc(appMock);

    // Assert that open was called with the correct link
    assert.strictEqual(openMock.calledOnceWithExactly('http://yeoman.io/learning/'), true);
    assert.strictEqual(navigateMock.called, false);
  });

  it('should navigate home when "Take me back home, Yo!" is selected', async () => {
    // Setup the prompt to resolve with the 'home' answer
    appMock.adapter.prompt.resolves({ whereTo: 'home' });

    // Load module and execute the exported function
    const helpFunc = loadHelpModule();
    await helpFunc(appMock);

    // Assert that navigate was called with 'home'
    assert.strictEqual(navigateMock.calledOnceWithExactly('home'), true);
    assert.strictEqual(openMock.called, false);
  });

  it('should open the FAQ link when selected', async () => {
    appMock.adapter.prompt.resolves({ whereTo: 'http://yeoman.io/learning/faq.html' });

    const helpFunc = loadHelpModule();
    await helpFunc(appMock);

    assert.strictEqual(openMock.calledOnceWithExactly('http://yeoman.io/learning/faq.html'), true);
    assert.strictEqual(navigateMock.called, false);
  });

  it('should handle prompt rejection gracefully', async () => {
    appMock.adapter.prompt.rejects(new Error('Prompt failed'));

    const helpFunc = loadHelpModule();
    try {
      await helpFunc(appMock);
      assert.fail('Expected error not thrown');
    } catch (error) {
      // Assert that the error message is as expected
      assert.strictEqual(error.message, 'Prompt failed');
      assert.strictEqual(openMock.called, false);
      assert.strictEqual(navigateMock.called, false);
    }
  });

  it('should handle unexpected "whereTo" value gracefully', async () => {
    appMock.adapter.prompt.resolves({ whereTo: 'invalid_url' });

    const helpFunc = loadHelpModule();
    await helpFunc(appMock);

    // Assert that open was called with the invalid URL
    assert.strictEqual(openMock.calledOnceWithExactly('invalid_url'), true);
    assert.strictEqual(navigateMock.called, false);
  });
});