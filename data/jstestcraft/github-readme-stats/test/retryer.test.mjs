// Import necessary modules
const assert = require('assert');
const sinon = require('sinon');
const retryer = require('/UT/dataset/github-readme-stats/src/common/retryer.js');

// Mock dependencies
const logger = {
  log: sinon.spy()
};

const CustomError = function (message, code) {
  this.message = message;
  this.code = code;
};
CustomError.NO_TOKENS = 'NO_TOKENS';
CustomError.MAX_RETRY = 'MAX_RETRY';

// Constants and env setup
const RETRIES = 3;
process.env.PAT_1 = 'token1';
process.env.PAT_2 = 'token2';
process.env.PAT_3 = 'token3';

// Define fetcher mock
const mockFetcher = (variables, token, retries) => {
  return new Promise((resolve, reject) => {
    if (token === 'token1' && retries === 0) {
      resolve({ data: { errors: [] } }); // Successful response
    } else if (token === 'token2') {
      resolve({
        data: {
          errors: [{ type: 'RATE_LIMITED' }]
        }
      }); // Rate limit error
    } else {
      reject({
        response: {
          data: { message: 'Bad credentials' }
        }
      }); // Bad credentials error
    }
  });
};

// Define tests
describe('retryer', () => {
  beforeEach(() => {
    logger.log.resetHistory();
  });

  it('should throw error when no RETRIES are set', async () => {
    const savedRetries = global.RETRIES;
    global.RETRIES = 0;
    await assert.rejects(() => retryer(mockFetcher, {}), new CustomError("No GitHub API tokens found", CustomError.NO_TOKENS));
    global.RETRIES = savedRetries;
  });

  it('should throw error when retries exceed RETRIES', async () => {
    await assert.rejects(() => retryer(mockFetcher, {}, RETRIES + 1), new CustomError("Downtime due to GitHub API rate limiting", CustomError.MAX_RETRY));
  });

  it('should return successful response with valid token', async () => {
    const response = await retryer(mockFetcher, {});
    assert.deepStrictEqual(response, { data: { errors: [] } });
  });

  it('should retry on rate limit error and return response', async () => {
    const response = await retryer(mockFetcher, {}, 1);
    assert.deepStrictEqual(response, { data: { errors: [] } });
    assert(logger.log.calledWith('PAT_2 Failed'));
  });

  it('should retry on bad credentials error and return response', async () => {
    const response = await retryer(mockFetcher, {}, 2);
    assert.deepStrictEqual(response, { data: { message: 'Bad credentials' } });
    assert(logger.log.calledWith('PAT_3 Failed'));
  });

  it('should handle unknown errors', async () => {
    const customFetcher = () => Promise.reject({ response: { data: { message: 'Unknown error' } } });
    const response = await retryer(customFetcher, {}, 0);
    assert.deepStrictEqual(response, { data: { message: 'Unknown error' } });
  });
});