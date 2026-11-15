// Test file for the code snippet located in /UT/dataset/github-readme-stats/scripts/close-stale-theme-prs.js

const assert = require('assert');
const sinon = require('sinon');
const { RequestError } = require('@octokit/request-error');
const octokitMock = {
  graphql: sinon.stub()
};

const fetchOpenPRs = require('/UT/dataset/github-readme-stats/scripts/close-stale-theme-prs.js');

describe('fetchOpenPRs', function () {

  afterEach(function () {
    sinon.restore();
  });

  it('should return an array of open pull requests', async function () {
    octokitMock.graphql.onFirstCall().resolves({
      repository: {
        open_prs: {
          nodes: [
            {
              number: 1,
              commits: { nodes: [{ commit: { pushedDate: '2023-10-01T00:00:00Z' } }] },
              labels: { nodes: [{ name: 'bug' }] },
              reviews: { nodes: [] }
            }
          ],
          pageInfo: {
            endCursor: null,
            hasNextPage: false
          }
        }
      }
    });

    const result = await fetchOpenPRs(octokitMock, 'user', 'repo', 'reviewer');
    assert.deepStrictEqual(result, [{
      number: 1,
      commits: { nodes: [{ commit: { pushedDate: '2023-10-01T00:00:00Z' } }] },
      labels: { nodes: [{ name: 'bug' }] },
      reviews: { nodes: [] }
    }]);
  });

  it('should handle pagination correctly', async function () {
    octokitMock.graphql.onCall(0).resolves({
      repository: {
        open_prs: {
          nodes: [
            {
              number: 1,
              commits: { nodes: [{ commit: { pushedDate: '2023-10-01T00:00:00Z' } }] },
              labels: { nodes: [{ name: 'bug' }] },
              reviews: { nodes: [] }
            }
          ],
          pageInfo: {
            endCursor: 'cursor1',
            hasNextPage: true
          }
        }
      }
    });

    octokitMock.graphql.onCall(1).resolves({
      repository: {
        open_prs: {
          nodes: [
            {
              number: 2,
              commits: { nodes: [{ commit: { pushedDate: '2023-10-02T00:00:00Z' } }] },
              labels: { nodes: [{ name: 'feature' }] },
              reviews: { nodes: [] }
            }
          ],
          pageInfo: {
            endCursor: null,
            hasNextPage: false
          }
        }
      }
    });

    const result = await fetchOpenPRs(octokitMock, 'user', 'repo', 'reviewer');
    assert.deepStrictEqual(result, [
      {
        number: 1,
        commits: { nodes: [{ commit: { pushedDate: '2023-10-01T00:00:00Z' } }] },
        labels: { nodes: [{ name: 'bug' }] },
        reviews: { nodes: [] }
      },
      {
        number: 2,
        commits: { nodes: [{ commit: { pushedDate: '2023-10-02T00:00:00Z' } }] },
        labels: { nodes: [{ name: 'feature' }] },
        reviews: { nodes: [] }
      }
    ]);
  });

  it('should throw an error and call setFailed for RequestError', async function () {
    const error = new RequestError('GraphQL error', 400, {
      request: {},
      response: {}
    });
    octokitMock.graphql.rejects(error);

    const setFailed = sinon.stub(global, 'setFailed');

    try {
      await fetchOpenPRs(octokitMock, 'user', 'repo', 'reviewer');
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err, error);
      assert(setFailed.calledOnceWithExactly('Could not retrieve top PRs using GraphQl: GraphQL error'));
    }

    setFailed.restore();
  });

  it('should throw an error for non-RequestError errors', async function () {
    const error = new Error('Unexpected error');
    octokitMock.graphql.rejects(error);

    try {
      await fetchOpenPRs(octokitMock, 'user', 'repo', 'reviewer');
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err, error);
    }
  });
});