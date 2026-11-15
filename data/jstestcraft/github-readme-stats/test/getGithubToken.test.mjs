// File: /UT/dataset/github-readme-stats/test/helpers.test.js

const assert = require('assert');
const proxyquire = require('proxyquire');

describe('getGitHubToken', function() {
  let getGitHubToken;
  let mockGetInput;
  let originalEnvToken;

  beforeEach(function() {
    // Mocking the getInput function
    mockGetInput = () => null;

    // Temporarily store the original environment variable
    originalEnvToken = process.env.GITHUB_TOKEN;

    // Import the function with proxyquire to replace getInput with a mock
    getGitHubToken = proxyquire('/UT/dataset/github-readme-stats/scripts/helpers.js', {
      './getInput': mockGetInput,
    });
  });

  afterEach(function() {
    // Restore the original environment variable
    process.env.GITHUB_TOKEN = originalEnvToken;
  });

  it('should throw an error if no token is provided', function() {
    // Ensure no token is set
    process.env.GITHUB_TOKEN = undefined;

    assert.throws(() => {
      getGitHubToken();
    }, /Could not find github token/);
  });

  it('should return the token from getInput if available', function() {
    // Mock getInput to return a specific token
    mockGetInput = () => 'mocked_token';
    getGitHubToken = proxyquire('/UT/dataset/github-readme-stats/scripts/helpers.js', {
      './getInput': mockGetInput,
    });

    const token = getGitHubToken();
    assert.strictEqual(token, 'mocked_token');
  });

  it('should return the token from the environment variable if available', function() {
    // Set the environment variable
    process.env.GITHUB_TOKEN = 'env_token';

    const token = getGitHubToken();
    assert.strictEqual(token, 'env_token');
  });

  it('should prioritize getInput token over environment variable', function() {
    // Set both getInput and environment variable
    process.env.GITHUB_TOKEN = 'env_token';
    mockGetInput = () => 'mocked_token';
    getGitHubToken = proxyquire('/UT/dataset/github-readme-stats/scripts/helpers.js', {
      './getInput': mockGetInput,
    });

    const token = getGitHubToken();
    assert.strictEqual(token, 'mocked_token');
  });

  it('should handle undefined and null values gracefully', function() {
    // Test with null environment variable
    process.env.GITHUB_TOKEN = null;

    assert.throws(() => {
      getGitHubToken();
    }, /Could not find github token/);

    // Test with undefined getInput return
    mockGetInput = () => undefined;
    getGitHubToken = proxyquire('/UT/dataset/github-readme-stats/scripts/helpers.js', {
      './getInput': mockGetInput,
    });

    assert.throws(() => {
      getGitHubToken();
    }, /Could not find github token/);
  });
});