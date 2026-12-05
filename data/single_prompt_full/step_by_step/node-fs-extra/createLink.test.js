const assert = require('assert');
const fs_extra = require('fs-extra');
const sinon = require('sinon');

describe('fs_extra.createLink', () => {
  let mockFn;
  
  beforeEach(() => {
    // Create a mock function that our wrapper will call
    mockFn = sinon.stub();
  });

  context('with callback', () => {
    it('should call callback with result when fn resolves', (done) => {
      const expectedResult = 'success';
      mockFn.resolves(expectedResult);
      const wrapper = fs_extra.createLink(mockFn);
      const callback = (err, result) => {
        assert.strictEqual(err, null);
        assert.strictEqual(result, expectedResult);
        done();
      };
      
      wrapper('arg1', 'arg2', callback);
      sinon.assert.calledWith(mockFn, 'arg1', 'arg2');
    });

    it('should call callback with error when fn rejects', (done) => {
      const expectedError = new Error('failed');
      mockFn.rejects(expectedError);
      const wrapper = fs_extra.createLink(mockFn);
      const callback = (err) => {
        assert.strictEqual(err, expectedError);
        done();
      };
      
      wrapper('arg1', callback);
    });

    it('should throw if last arg is not a function', () => {
      const wrapper = fs_extra.createLink(mockFn);
      assert.throws(() => wrapper('arg1', 'not-a-function'), {
        message: 'Callback must be a function'
      });
    });
  });

  context('without callback (promise)', () => {
    it('should return promise that resolves with fn result', async () => {
      const expectedResult = 'promise success';
      mockFn.resolves(expectedResult);
      const wrapper = fs_extra.createLink(mockFn);
      
      const result = await wrapper('arg1', 'arg2');
      assert.strictEqual(result, expectedResult);
      sinon.assert.calledWith(mockFn, 'arg1', 'arg2');
    });

    it('should return promise that rejects with fn error', async () => {
      const expectedError = new Error('promise failed');
      mockFn.rejects(expectedError);
      const wrapper = fs_extra.createLink(mockFn);
      
      await assert.rejects(async () => {
        await wrapper('arg1');
      }, expectedError);
    });
  });

  context('edge cases', () => {
    it('should handle empty arguments', () => {
      const wrapper = fs_extra.createLink(mockFn);
      assert.throws(() => wrapper(), {
        message: 'fn is not a function'
      });
    });

    it('should handle non-function callback', () => {
      const wrapper = fs_extra.createLink(mockFn);
      assert.throws(() => wrapper('arg1', 'not-a-function'), {
        message: 'Callback must be a function'
      });
    });
  });
});
