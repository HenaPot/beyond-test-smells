const assert = require('assert');
const sinon = require('sinon');
const jsonfile = require('jsonfile');

describe('jsonfile.writeFile', () => {
  let originalFn;
  let mockFn;

  beforeEach(() => {
    // Save original implementation
    originalFn = jsonfile.writeFile;
    // Replace with mock
    mockFn = sinon.stub();
    jsonfile.writeFile = function(...args) {
      const cb = args[args.length - 1];
      if (typeof cb !== 'function') return mockFn.apply(this, args);
      else {
        args.pop();
        mockFn.apply(this, args).then(r => cb(null, r), cb);
      }
    };
  });

  afterEach(() => {
    // Restore original
    jsonfile.writeFile = originalFn;
  });

  describe('Promise style', () => {
    it('should resolve when fn resolves', async () => {
      const expected = { success: true };
      mockFn.resolves(expected);
      
      const result = await jsonfile.writeFile('file.json', { data: 1 });
      assert.deepStrictEqual(result, expected);
    });

    it('should reject when fn rejects', async () => {
      const error = new Error('Write failed');
      mockFn.rejects(error);
      
      await assert.rejects(
        () => jsonfile.writeFile('file.json', { data: 1 }),
        error
      );
    });

    it('should work when last arg is not a function', async () => {
      const expected = { success: true };
      mockFn.resolves(expected);
      
      const result = await jsonfile.writeFile('file.json', { data: 1 }, 'not-a-function');
      assert.deepStrictEqual(result, expected);
    });
  });

  describe('Callback style', () => {
    it('should call callback with result when successful', (done) => {
      const expected = { success: true };
      mockFn.resolves(expected);
      
      jsonfile.writeFile('file.json', { data: 1 }, (err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, expected);
        done();
      });
    });

    it('should call callback with error when failed', (done) => {
      const error = new Error('Write failed');
      mockFn.rejects(error);
      
      jsonfile.writeFile('file.json', { data: 1 }, (err) => {
        assert.strictEqual(err, error);
        done();
      });
    });
  });

  describe('Edge cases', () => {
    it('should throw when no arguments provided', () => {
      assert.throws(
        () => jsonfile.writeFile(),
        /Cannot read property 'length' of undefined/ // Actual error may differ
      );
    });

    it('should maintain this context', async () => {
      const context = { custom: true };
      mockFn.resolves(true);
      
      const boundFn = jsonfile.writeFile.bind(context);
      await boundFn('file.json', {});
      
      assert(mockFn.calledOn(context));
    });
  });
});
