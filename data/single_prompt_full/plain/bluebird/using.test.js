const bluebird = require('bluebird');
const assert = require('assert');
const { describe, it } = require('mocha');

describe('bluebird.using', () => {
  it('should reject when fewer than 2 arguments are passed', async () => {
    try {
      await bluebird.using();
      assert.fail('Should have rejected');
    } catch (err) {
      assert.strictEqual(err.message, 'you must pass at least 2 arguments to Promise.using');
    }
  });

  it('should reject when last argument is not a function', async () => {
    try {
      await bluebird.using('resource', 'not-a-function');
      assert.fail('Should have rejected');
    } catch (err) {
      assert.strictEqual(err.message, 'expecting a function but got string');
    }
  });

  it('should work with disposers', async () => {
    let disposed = false;
    const resource = bluebird.resolve('resource').disposer(() => {
      disposed = true;
    });

    const result = await bluebird.using(resource, (resource) => {
      return resource.toUpperCase();
    });

    assert.strictEqual(result, 'RESOURCE');
    assert.strictEqual(disposed, true);
  });

  it('should spread arguments by default', async () => {
    const res1 = bluebird.resolve('resource1');
    const res2 = bluebird.resolve('resource2');

    const result = await bluebird.using(res1, res2, (r1, r2) => {
      return r1 + r2;
    });

    assert.strictEqual(result, 'resource1resource2');
  });

  it('should not spread arguments when single array is passed', async () => {
    const res1 = bluebird.resolve('resource1');
    const res2 = bluebird.resolve('resource2');

    const result = await bluebird.using([res1, res2], (resources) => {
      return resources.join('');
    });

    assert.strictEqual(result, 'resource1resource2');
  });

  it('should dispose resources even when handler fails', async () => {
    let disposed = false;
    const resource = bluebird.resolve('resource').disposer(() => {
      disposed = true;
    });

    try {
      await bluebird.using(resource, () => {
        throw new Error('handler failed');
      });
      assert.fail('Should have rejected');
    } catch (err) {
      assert.strictEqual(err.message, 'handler failed');
      assert.strictEqual(disposed, true);
    }
  });

  it('should reject if any resource promise rejects', async () => {
    const goodResource = bluebird.resolve('good');
    const badResource = bluebird.reject(new Error('bad resource'));

    try {
      await bluebird.using(goodResource, badResource, () => {
        assert.fail('Handler should not be called');
      });
      assert.fail('Should have rejected');
    } catch (err) {
      assert.strictEqual(err.message, 'bad resource');
    }
  });

  it('should cancel pending resources when handler rejects', async () => {
    let resource1Disposed = false;
    let resource2Disposed = false;

    const resource1 = new bluebird((resolve) => setTimeout(() => resolve('r1'), 100))
      .disposer(() => { resource1Disposed = true; });
    
    const resource2 = new bluebird((resolve) => setTimeout(() => resolve('r2'), 100))
      .disposer(() => { resource2Disposed = true; });

    try {
      await bluebird.using(resource1, resource2, () => {
        throw new Error('handler error');
      });
      assert.fail('Should have rejected');
    } catch (err) {
      assert.strictEqual(err.message, 'handler error');
      // Give time for disposers to run
      await bluebird.delay(50);
      assert.strictEqual(resource1Disposed, true);
      assert.strictEqual(resource2Disposed, true);
    }
  });
});
