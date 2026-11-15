// File: /UT/dataset/github-readme-stats/test/helpers.test.js
const assert = require('assert');
const getRepoDetails = require('/UT/dataset/github-readme-stats/scripts/helpers.js');

// Mock constants for OWNER and REPO, assuming they are globally defined somewhere in the real project
global.OWNER = 'defaultOwner';
global.REPO = 'defaultRepo';

describe('getRepoDetails Function', function() {
  it('should return correct owner and repo from context', function() {
    const ctx = {
      repo: {
        owner: 'testOwner',
        repo: 'testRepo'
      }
    };
    const result = getRepoDetails(ctx);
    assert.strictEqual(result.owner, 'testOwner');
    assert.strictEqual(result.repo, 'testRepo');
  });

  it('should return default OWNER and REPO when context is null', function() {
    const ctx = null;
    const result = getRepoDetails(ctx);
    assert.strictEqual(result.owner, global.OWNER);
    assert.strictEqual(result.repo, global.REPO);
  });

  it('should return default OWNER and REPO when context has no repo', function() {
    const ctx = {};
    const result = getRepoDetails(ctx);
    assert.strictEqual(result.owner, global.OWNER);
    assert.strictEqual(result.repo, global.REPO);
  });

  it('should return default OWNER and REPO when context repo is null', function() {
    const ctx = { repo: null };
    const result = getRepoDetails(ctx);
    assert.strictEqual(result.owner, global.OWNER);
    assert.strictEqual(result.repo, global.REPO);
  });

  it('should return default OWNER and REPO when context repo is incomplete', function() {
    const ctx = { repo: { owner: 'partialOwner' }};
    const result = getRepoDetails(ctx);
    assert.strictEqual(result.owner, global.OWNER);
    assert.strictEqual(result.repo, global.REPO);
  });

  it('should handle unexpected context types gracefully', function() {
    const invalidInputs = [undefined, NaN, '', 0, -1, Infinity, -Infinity, [], () => {}];

    invalidInputs.forEach((ctx) => {
      const result = getRepoDetails(ctx);
      assert.strictEqual(result.owner, global.OWNER);
      assert.strictEqual(result.repo, global.REPO);
    });
  });

  it('should not fail with very large context objects', function() {
    const ctx = { repo: { owner: 'owner', repo: 'repo', data: 'a'.repeat(1e6) } };
    const result = getRepoDetails(ctx);
    assert.strictEqual(result.owner, 'owner');
    assert.strictEqual(result.repo, 'repo');
  });

  it('should correctly handle context with prototype chain manipulation', function() {
    const repoProto = { owner: 'protoOwner', repo: 'protoRepo' };
    const ctx = Object.create(repoProto);
    ctx.repo = { owner: 'directOwner', repo: 'directRepo' };

    const result = getRepoDetails(ctx);
    assert.strictEqual(result.owner, 'directOwner');
    assert.strictEqual(result.repo, 'directRepo');
  });

  it('should handle context with overridden error variable', function() {
    const ctx = {
      repo: {
        owner: 'testOwner',
        repo: 'testRepo'
      }
    };

    const error = new Error('Test error');
    const result = getRepoDetails(ctx);
    assert.strictEqual(result.owner, 'testOwner');
    assert.strictEqual(result.repo, 'testRepo');
    assert.strictEqual(error.message, 'Test error'); // Ensure error has not been altered
  });
});