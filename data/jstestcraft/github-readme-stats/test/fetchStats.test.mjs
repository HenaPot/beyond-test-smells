const assert = require('assert');
const sinon = require('sinon');
const statsFetcher = require('/UT/dataset/github-readme-stats/src/fetchers/stats-fetcher.js');
const { MissingParamError, CustomError } = require('/UT/dataset/github-readme-stats/src/errors');
const { calculateRank, wrapTextMultiline } = require('/UT/dataset/github-readme-stats/src/utils');

describe('Stats Fetcher Function', function () {
  let sandbox;

  beforeEach(function () {
    sandbox = sinon.createSandbox();
  });

  afterEach(function () {
    sandbox.restore();
  });

  it('should throw MissingParamError if username is not provided', async function () {
    const fetchStats = statsFetcher.default; // Assuming default export
    await assert.rejects(fetchStats(), MissingParamError);
  });

  it('should fetch stats successfully for valid username', async function () {
    const fetchStats = statsFetcher.default;
    const username = 'validUser';

    const mockResponse = {
      data: {
        data: {
          user: {
            name: 'Test User',
            login: 'validUser',
            contributionsCollection: {
              totalCommitContributions: 50,
              totalPullRequestReviewContributions: 10,
            },
            pullRequests: {
              totalCount: 20,
            },
            mergedPullRequests: {
              totalCount: 15,
            },
            openIssues: {
              totalCount: 5,
            },
            closedIssues: {
              totalCount: 10,
            },
            repositoryDiscussions: {
              totalCount: 2,
            },
            repositoryDiscussionComments: {
              totalCount: 3,
            },
            repositoriesContributedTo: {
              totalCount: 5,
            },
            repositories: {
              nodes: [
                { name: 'repo1', stargazers: { totalCount: 10 } },
                { name: 'repo2', stargazers: { totalCount: 20 } }
              ],
              totalCount: 3,
            },
            followers: {
              totalCount: 100,
            }
          }
        }
      }
    };

    const mockStatsFetcher = sandbox.stub().resolves(mockResponse);
    const mockCalculateRank = sandbox.stub().returns({ level: 'A', percentile: 85 });

    statsFetcher.statsFetcher = mockStatsFetcher;
    calculateRank.calculateRank = mockCalculateRank;

    const stats = await fetchStats(username);

    assert.strictEqual(stats.name, 'Test User');
    assert.strictEqual(stats.totalPRs, 20);
    assert.strictEqual(stats.totalPRsMerged, 15);
    assert.strictEqual(stats.mergedPRsPercentage, 75);
    assert.strictEqual(stats.totalReviews, 10);
    assert.strictEqual(stats.totalCommits, 50);
    assert.strictEqual(stats.totalIssues, 15);
    assert.strictEqual(stats.totalDiscussionsStarted, 2);
    assert.strictEqual(stats.totalDiscussionsAnswered, 3);
    assert.strictEqual(stats.contributedTo, 5);
    assert.strictEqual(stats.totalStars, 30);
    assert.deepStrictEqual(stats.rank, { level: 'A', percentile: 85 });
  });

  it('should handle GraphQL errors correctly', async function () {
    const fetchStats = statsFetcher.default;
    const username = 'validUser';

    const mockResponse = {
      data: {
        errors: [{
          type: 'NOT_FOUND',
          message: 'User not found'
        }]
      }
    };

    const mockStatsFetcher = sandbox.stub().resolves(mockResponse);

    statsFetcher.statsFetcher = mockStatsFetcher;

    await assert.rejects(fetchStats(username), err => {
      assert.strictEqual(err.message, 'User not found');
      assert.strictEqual(err.code, CustomError.USER_NOT_FOUND);
      return true;
    });
  });

  it('should correctly process stats with include_all_commits flag', async function () {
    const fetchStats = statsFetcher.default;
    const username = 'validUser';
    const include_all_commits = true;

    const mockResponse = {
      data: {
        data: {
          user: {
            name: 'Test User',
            login: 'validUser',
            contributionsCollection: {
              totalCommitContributions: 50,
            },
            pullRequests: {
              totalCount: 20,
            },
            mergedPullRequests: {
              totalCount: 15,
            },
            repositories: {
              nodes: [],
            },
          }
        }
      }
    };

    const mockTotalCommitsFetcher = sandbox.stub().resolves(100);
    const mockStatsFetcher = sandbox.stub().resolves(mockResponse);
    const mockCalculateRank = sandbox.stub().returns({ level: 'A', percentile: 85 });

    statsFetcher.statsFetcher = mockStatsFetcher;
    statsFetcher.totalCommitsFetcher = mockTotalCommitsFetcher;
    calculateRank.calculateRank = mockCalculateRank;

    const stats = await fetchStats(username, include_all_commits);

    assert.strictEqual(stats.totalCommits, 100);
  });

  it('should filter out repos specified in exclude_repo', async function () {
    const fetchStats = statsFetcher.default;
    const username = 'validUser';
    const exclude_repo = ['repo1'];

    const mockResponse = {
      data: {
        data: {
          user: {
            name: 'Test User',
            login: 'validUser',
            repositories: {
              nodes: [
                { name: 'repo1', stargazers: { totalCount: 10 } },
                { name: 'repo2', stargazers: { totalCount: 20 } }
              ],
            }
          }
        }
      }
    };

    const mockStatsFetcher = sandbox.stub().resolves(mockResponse);
    const mockCalculateRank = sandbox.stub().returns({ level: 'A', percentile: 85 });

    statsFetcher.statsFetcher = mockStatsFetcher;
    calculateRank.calculateRank = mockCalculateRank;

    const stats = await fetchStats(username, false, exclude_repo);

    assert.strictEqual(stats.totalStars, 20);
  });

  it('should handle malformed responses gracefully', async function () {
    const fetchStats = statsFetcher.default;
    const username = 'validUser';

    const mockResponse = {
      data: {
        data: {
          user: null
        }
      }
    };

    const mockStatsFetcher = sandbox.stub().resolves(mockResponse);

    statsFetcher.statsFetcher = mockStatsFetcher;

    await assert.rejects(fetchStats(username), err => {
      assert.strictEqual(err.message, 'Could not fetch user.');
      assert.strictEqual(err.code, CustomError.USER_NOT_FOUND);
      return true;
    });
  });

  it('should calculate rank correctly based on fetched stats', async function () {
    const fetchStats = statsFetcher.default;
    const username = 'validUser';

    const mockResponse = {
      data: {
        data: {
          user: {
            name: 'Test User',
            login: 'validUser',
            contributionsCollection: {
              totalCommitContributions: 50,
              totalPullRequestReviewContributions: 10,
            },
            pullRequests: {
              totalCount: 20,
            },
            repositories: {
              nodes: [],
              totalCount: 3,
            },
            followers: {
              totalCount: 100,
            }
          }
        }
      }
    };

    const mockStatsFetcher = sandbox.stub().resolves(mockResponse);
    const mockCalculateRank = sandbox.stub().returns({ level: 'A', percentile: 85 });

    statsFetcher.statsFetcher = mockStatsFetcher;
    calculateRank.calculateRank = mockCalculateRank;

    const stats = await fetchStats(username);

    assert.deepStrictEqual(stats.rank, { level: 'A', percentile: 85 });
    assert.ok(mockCalculateRank.calledOnce);
  });
});