const assert = require('assert');
const axios = require('axios');
const sinon = require('sinon');
const myFunction = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('GitHub GraphQL Request Function', function () {
  let axiosPostStub;

  beforeEach(() => {
    axiosPostStub = sinon.stub(axios, 'post');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should make a POST request to the GitHub GraphQL API with correct parameters', async function () {
    const data = { query: '{ viewer { login } }' };
    const headers = { Authorization: 'Bearer token' };
    
    axiosPostStub.resolves({ status: 200, data: { data: { viewer: { login: 'testuser' } } } });
    
    const response = await myFunction(data, headers);
    
    assert.strictEqual(axiosPostStub.calledOnce, true);
    assert.strictEqual(axiosPostStub.args[0][0], 'https://api.github.com/graphql');
    assert.deepStrictEqual(axiosPostStub.args[0][1].headers, headers);
    assert.deepStrictEqual(axiosPostStub.args[0][1].data, data);
    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.data.data.viewer.login, 'testuser');
  });

  it('should handle axios errors', async function () {
    const data = null;
    const headers = { Authorization: 'Bearer token' };
    
    axiosPostStub.rejects(new Error('Network Error'));
    
    try {
      await myFunction(data, headers);
      assert.fail('Expected error was not thrown');
    } catch (error) {
      assert.strictEqual(error.message, 'Network Error');
    }
  });

  it('should handle missing headers gracefully', async function () {
    const data = { query: '{ viewer { login } }' };
    const headers = undefined;
    
    axiosPostStub.rejects(new Error('Request failed with status code 401'));
    
    try {
      await myFunction(data, headers);
      assert.fail('Expected error was not thrown');
    } catch (error) {
      assert.strictEqual(error.message, 'Request failed with status code 401');
    }
  });

  it('should handle missing data gracefully', async function () {
    const data = undefined;
    const headers = { Authorization: 'Bearer token' };
    
    axiosPostStub.rejects(new Error('Request failed with status code 400'));
    
    try {
      await myFunction(data, headers);
      assert.fail('Expected error was not thrown');
    } catch (error) {
      assert.strictEqual(error.message, 'Request failed with status code 400');
    }
  });

  it('should handle empty data object', async function () {
    const data = {};
    const headers = { Authorization: 'Bearer token' };
    
    axiosPostStub.resolves({ status: 200, data: {} });
    
    const response = await myFunction(data, headers);
    
    assert.strictEqual(response.status, 200);
    assert.deepStrictEqual(response.data, {});
  });

  it('should ensure headers include authorization', async function () {
    const data = { query: '{ viewer { login } }' };
    const headers = { Authorization: null };
    
    axiosPostStub.rejects(new Error('Request failed with status code 401'));
    
    try {
      await myFunction(data, headers);
      assert.fail('Expected error was not thrown');
    } catch (error) {
      assert.strictEqual(error.message, 'Request failed with status code 401');
    }
  });
});