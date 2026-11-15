const assert = require('assert');
const { MissingParamError } = require('../../../dataset/github-readme-stats/src/errors');
const gistFetcher = require('../../../dataset/github-readme-stats/src/fetchers/gist-fetcher');
const { retryer } = require('../../../dataset/github-readme-stats/src/utils/retryer');
const { calculatePrimaryLanguage } = require('../../../dataset/github-readme-stats/src/utils/language-calculator');

// Mock data setup
const mockGistData = {
  data: {
    data: {
      viewer: {
        gist: {
          files: {
            'file1.js': { name: 'file1.js' }
          },
          owner: { login: 'ownername' },
          description: 'A gist description',
          stargazerCount: 5,
          forks: { totalCount: 2 }
        }
      }
    }
  }
};

describe('Gist Fetcher', () => {
  // Mock retryer to simulate API calls
  beforeEach(() => {
    // Reset retryer mock for each test
    retryer.mockReset();
  });

  it('should throw MissingParamError when id is not provided', async () => {
    await assert.rejects(
      async () => await gistFetcher(),
      (err) => {
        assert.strictEqual(err instanceof MissingParamError, true);
        assert.strictEqual(err.message, "Missing required parameters: id for /api/gist?id=GIST_ID");
        return true;
      }
    );
  });

  it('should throw an error if API returns errors', async () => {
    retryer.mockImplementation(async () => ({
      data: { errors: [{ message: 'Some API error' }] }
    }));

    await assert.rejects(
      async () => await gistFetcher('someid'),
      (err) => {
        assert.strictEqual(err.message, 'Some API error');
        return true;
      }
    );
  });

  it('should throw an error if the gist is not found', async () => {
    retryer.mockImplementation(async () => ({
      data: { data: { viewer: { gist: null } } }
    }));

    await assert.rejects(
      async () => await gistFetcher('someid'),
      (err) => {
        assert.strictEqual(err.message, 'Gist not found');
        return true;
      }
    );
  });

  it('should return correct data structure when gist is found', async () => {
    retryer.mockImplementation(async () => mockGistData);

    const result = await gistFetcher('someid');

    assert.strictEqual(result.name, 'file1.js');
    assert.strictEqual(result.nameWithOwner, 'ownername/file1.js');
    assert.strictEqual(result.description, 'A gist description');
    assert.strictEqual(result.starsCount, 5);
    assert.strictEqual(result.forksCount, 2);
  });

  it('should handle calculatePrimaryLanguage correctly', async () => {
    retryer.mockImplementation(async () => mockGistData);

    const calculatePrimaryLanguageStub = jest
      .spyOn(calculatePrimaryLanguage)
      .mockReturnValue('JavaScript');

    const result = await gistFetcher('someid');

    assert.strictEqual(result.language, 'JavaScript');
    assert.strictEqual(calculatePrimaryLanguageStub.mock.calls.length, 1);

    calculatePrimaryLanguageStub.mockRestore();
  });
});