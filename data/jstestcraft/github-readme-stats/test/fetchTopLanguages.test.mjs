// Import necessary modules
const assert = require('assert');
const { MissingParamError, CustomError } = require('/UT/dataset/github-readme-stats/src/errors');
const {
  retryer
} = require('/UT/dataset/github-readme-stats/src/utils/network');
const fetchTopLanguages = require('/UT/dataset/github-readme-stats/src/fetchers/top-languages-fetcher');

// Mock function for fetcher
const fetcher = async ({ login }) => {
  return {
    data: {
      data: {
        user: {
          repositories: {
            nodes: [
              {
                name: 'RepoA',
                size: 2000,
                languages: {
                  edges: [{
                    size: 1000,
                    node: { name: "JavaScript", color: "#f1e05a" }
                  }],
                },
              },
              {
                name: 'RepoB',
                size: 500,
                languages: {
                  edges: [{
                    size: 500,
                    node: { name: "Python", color: "#3572A5" }
                  }],
                },
              },
            ],
          },
        },
      },
      errors: null,
    },
  };
};

// Stub retryer to use mocked fetcher
const mockedRetryer = async (fn, args) => {
  if (fn === fetcher) {
    return await fn(args);
  }
};

// Set up mock retryer function
fetchTopLanguages.__setMockRetryer(mockedRetryer);

describe('Top Languages Fetcher', function () {

  it('should throw error if username is not provided', async function () {
    await assert.rejects(
      async () => {
        await fetchTopLanguages();
      },
      (err) => {
        assert.ok(err instanceof MissingParamError);
        assert.deepStrictEqual(err.missingParams, ["username"]);
        return true;
      }
    );
  });

  it('should handle API errors with NOT_FOUND type', async function () {
    // Mock error response
    const errorResponse = {
      errors: [{ type: "NOT_FOUND", message: "User not found" }],
    };

    // Stub retryer to return mocked error response
    fetchTopLanguages.__setMockRetryer(async () => ({
      data: errorResponse,
    }));

    await assert.rejects(
      async () => {
        await fetchTopLanguages('nonexistent-user');
      },
      (err) => {
        assert.ok(err instanceof CustomError);
        assert.strictEqual(err.message, "User not found");
        assert.strictEqual(err.code, CustomError.USER_NOT_FOUND);
        return true;
      }
    );
  });

  it('should handle generic GraphQL errors', async function () {
    // Mock error response
    const errorResponse = {
      errors: [{ message: "Some error" }],
    };

    // Stub retryer to return mocked error response
    fetchTopLanguages.__setMockRetryer(async () => ({
      data: errorResponse,
    }));

    await assert.rejects(
      async () => {
        await fetchTopLanguages('someuser');
      },
      (err) => {
        assert.ok(err instanceof CustomError);
        assert.strictEqual(err.code, CustomError.GRAPHQL_ERROR);
        return true;
      }
    );
  });

  it('should exclude repositories specified in exclude_repo', async function () {
    const topLangs = await fetchTopLanguages('someuser', ['RepoB']);
    assert.strictEqual(Object.keys(topLangs).length, 1);
    assert.ok(topLangs['JavaScript']);
    assert.ok(!topLangs['Python']);
  });

  it('should calculate size and count weighting correctly', async function () {
    const topLangs = await fetchTopLanguages('testuser', [], 2, 1);
    assert.strictEqual(Object.keys(topLangs).length, 2);
    assert.strictEqual(topLangs['JavaScript'].size, Math.pow(1000, 2));
    assert.strictEqual(topLangs['Python'].size, Math.pow(500, 2));
  });

  it('should return top languages sorted by size', async function () {
    const topLangs = await fetchTopLanguages('testuser');
    const keys = Object.keys(topLangs);

    assert.ok(keys.indexOf('JavaScript') < keys.indexOf('Python'));
  });

  it('should handle edge cases with empty repositories and languages', async function () {
    // Mock an empty response
    fetchTopLanguages.__setMockRetryer(async () => ({
      data: {
        data: {
          user: {
            repositories: {
              nodes: [],
            },
          },
        },
      },
      errors: null,
    }));

    const topLangs = await fetchTopLanguages('emptyuser');
    assert.deepStrictEqual(topLangs, {});
  });
});