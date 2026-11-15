// Import necessary modules
const assert = require('assert');
const axios = require('axios');
const sinon = require('sinon');
const wakatimeFetcher = require('/UT/dataset/github-readme-stats/src/fetchers/wakatime-fetcher.js');
const { MissingParamError, CustomError } = require('/UT/dataset/github-readme-stats/src/errors');

// Mock axios for testing
let axiosGetStub;

// Mocha test suite
describe('Wakatime Fetcher', function () {
  // Setup and teardown hooks for stubbing
  beforeEach(function () {
    axiosGetStub = sinon.stub(axios, 'get');
  });

  afterEach(function () {
    axiosGetStub.restore();
  });

  // Test cases
  it('should throw MissingParamError if username is not provided', async function () {
    await assert.rejects(
      async () => {
        await wakatimeFetcher({ api_domain: 'wakatime.com' });
      },
      (err) => {
        assert.strictEqual(err instanceof MissingParamError, true);
        assert.deepStrictEqual(err.missingParams, ['username']);
        return true;
      }
    );
  });

  it('should fetch data successfully when correct username is provided', async function () {
    const fakeData = { data: { goals: [] } };
    axiosGetStub.resolves({ data: fakeData });

    const result = await wakatimeFetcher({ username: 'testuser', api_domain: 'wakatime.com' });
    assert.deepStrictEqual(result, fakeData.data);
  });

  it('should handle api_domain with trailing slash correctly', async function () {
    const fakeData = { data: { goals: [] } };
    axiosGetStub.resolves({ data: fakeData });

    const result = await wakatimeFetcher({ username: 'testuser', api_domain: 'wakatime.com/' });
    assert.deepStrictEqual(result, fakeData.data);
  });

  it('should throw CustomError if response status is not 2xx', async function () {
    axiosGetStub.rejects({ response: { status: 404 } });

    await assert.rejects(
      async () => {
        await wakatimeFetcher({ username: 'nonexistentuser' });
      },
      (err) => {
        assert.strictEqual(err instanceof CustomError, true);
        assert.strictEqual(err.message, `Could not resolve to a User with the login of 'nonexistentuser'`);
        assert.strictEqual(err.code, 'WAKATIME_USER_NOT_FOUND');
        return true;
      }
    );
  });

  it('should re-throw error if it is not a status error', async function () {
    const error = new Error('Network Error');
    axiosGetStub.rejects(error);

    await assert.rejects(
      async () => {
        await wakatimeFetcher({ username: 'testuser' });
      },
      (err) => {
        assert.strictEqual(err, error);
        return true;
      }
    );
  });

  it('should handle undefined api_domain by using default domain', async function () {
    const fakeData = { data: { goals: [] } };
    axiosGetStub.resolves({ data: fakeData });

    const result = await wakatimeFetcher({ username: 'testuser' });
    assert.deepStrictEqual(result, fakeData.data);
    assert.strictEqual(axiosGetStub.firstCall.args[0], 'https://wakatime.com/api/v1/users/testuser/stats?is_including_today=true');
  });
});