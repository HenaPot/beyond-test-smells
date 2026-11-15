// Import necessary modules
const assert = require('assert');
const path = require('path');

// Assuming the function is exported from the specified path
const install = require('/UT/dataset/yo/lib/routes/install');
const sinon = require('sinon'); // For mocking purposes, if needed

describe('install.js', function() {
  let appMock;

  // This will run before each test
  beforeEach(function() {
    // Set up the appMock object
    appMock = {
      adapter: {
        prompt: sinon.stub().returns(Promise.resolve({ searchTerm: '' })),
      },
    };
  });

  // Testing the normal operation
  it('should prompt user for input and call searchNpm with the provided searchTerm', async function() {
    const mockSearchTerm = 'generator-test';
    const searchNpmStub = sinon.stub().resolves();

    // Replace the actual searchNpm with a stub
    const { searchNpm } = require('/UT/dataset/yo/lib/routes/install');
    const searchNpmOriginal = searchNpm;
    searchNpm = searchNpmStub;

    appMock.adapter.prompt.resolves({ searchTerm: mockSearchTerm });

    await install(appMock);

    assert.strictEqual(appMock.adapter.prompt.calledOnce, true);
    assert.strictEqual(searchNpmStub.calledOnce, true);
    assert.strictEqual(searchNpmStub.calledWith(appMock, mockSearchTerm), true);

    // Restore original searchNpm
    searchNpm = searchNpmOriginal;
  });

  // Edge case: when prompt returns empty searchTerm
  it('should handle empty searchTerm input', async function() {
    const searchNpmStub = sinon.stub().resolves();

    // Replace the actual searchNpm with a stub
    const { searchNpm } = require('/UT/dataset/yo/lib/routes/install');
    const searchNpmOriginal = searchNpm;
    searchNpm = searchNpmStub;

    appMock.adapter.prompt.resolves({ searchTerm: '' });

    await install(appMock);

    assert.strictEqual(appMock.adapter.prompt.calledOnce, true);
    assert.strictEqual(searchNpmStub.calledOnce, true);
    assert.strictEqual(searchNpmStub.calledWith(appMock, ''), true);

    // Restore original searchNpm
    searchNpm = searchNpmOriginal;
  });

  // Edge case: when prompt function is rejected
  it('should handle prompt rejection gracefully', async function() {
    appMock.adapter.prompt.rejects(new Error('Prompt failed'));

    try {
      await install(appMock);
    } catch (error) {
      assert.strictEqual(error.message, 'Prompt failed');
    }

    assert.strictEqual(appMock.adapter.prompt.calledOnce, true);
  });

  // Clean up
  afterEach(function() {
    sinon.restore();
  });
});