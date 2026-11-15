const assert = require('assert');
const sinon = require('sinon');
const repoFetcher = require('/UT/dataset/github-readme-stats/src/fetchers/repo-fetcher.js');
const { MissingParamError } = require('/UT/dataset/github-readme-stats/src/errors.js'); // Assuming that MissingParamError is imported from a specific file

describe('Repo Fetcher', function() {
  let retryerStub;
  let fetcherStub;

  beforeEach(function() {
    retryerStub = sinon.stub();
    fetcherStub = sinon.stub();
  });

  it('should throw MissingParamError if both username and reponame are missing', async function() {
    await assert.rejects(
      repoFetcher(null, null),
      error => error instanceof MissingParamError && error.message.includes('username') && error.message.includes('repo')
    );
  });

  it('should throw MissingParamError if username is missing', async function() {
    await assert.rejects(
      repoFetcher(null, 'someRepo'),
      error => error instanceof MissingParamError && error.message.includes('username')
    );
  });

  it('should throw MissingParamError if reponame is missing', async function() {
    await assert.rejects(
      repoFetcher('someUser', null),
      error => error instanceof MissingParamError && error.message.includes('repo')
    );
  });

  it('should throw "Not found" error if neither user nor organization data is present', async function() {
    retryerStub.resolves({ data: { data: {} } });
    await assert.rejects(
      repoFetcher('someUser', 'someRepo'),
      error => error.message === 'Not found'
    );
  });

  it('should throw "User Repository Not found" if user repository is not found or is private', async function() {
    retryerStub.resolves({ data: { data: { user: { repository: null } } } });
    await assert.rejects(
      repoFetcher('someUser', 'someRepo'),
      error => error.message === 'User Repository Not found'
    );

    retryerStub.resolves({ data: { data: { user: { repository: { isPrivate: true } } } } });
    await assert.rejects(
      repoFetcher('someUser', 'someRepo'),
      error => error.message === 'User Repository Not found'
    );
  });

  it('should throw "Organization Repository Not found" if organization repository is not found or is private', async function() {
    retryerStub.resolves({ data: { data: { organization: { repository: null } } } });
    await assert.rejects(
      repoFetcher('someUser', 'someRepo'),
      error => error.message === 'Organization Repository Not found'
    );

    retryerStub.resolves({ data: { data: { organization: { repository: { isPrivate: true } } } } });
    await assert.rejects(
      repoFetcher('someUser', 'someRepo'),
      error => error.message === 'Organization Repository Not found'
    );
  });

  it('should return repository data for user with star count', async function() {
    const mockRepo = {
      name: 'repo',
      stargazers: { totalCount: 5 },
    };
    retryerStub.resolves({ data: { data: { user: { repository: mockRepo } } } });
    const result = await repoFetcher('someUser', 'someRepo');
    assert.deepStrictEqual(result, { ...mockRepo, starCount: 5 });
  });

  it('should return repository data for organization with star count', async function() {
    const mockRepo = {
      name: 'repo',
      stargazers: { totalCount: 10 },
    };
    retryerStub.resolves({ data: { data: { organization: { repository: mockRepo } } } });
    const result = await repoFetcher('someUser', 'someRepo');
    assert.deepStrictEqual(result, { ...mockRepo, starCount: 10 });
  });

  it('should throw "Unexpected behavior" error if data structure is unexpected', async function() {
    retryerStub.resolves({ data: { data: { user: {}, organization: {} } } });
    await assert.rejects(
      repoFetcher('someUser', 'someRepo'),
      error => error.message === 'Unexpected behavior'
    );
  });
});