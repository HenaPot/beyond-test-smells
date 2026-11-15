const assert = require('assert');
const dirty = require('dirty');
const fs = require('fs');
const { EventEmitter } = require('events');

describe('Dirty', () => {
  describe('Basic Operations', () => {
    let db;

    beforeEach(() => {
      db = new dirty.Dirty();
    });

    afterEach(() => {
      db.close();
    });

    it('should set and get values', () => {
      db.set('foo', 'bar');
      assert.strictEqual(db.get('foo'), 'bar');
    });

    it('should return undefined for non-existent keys', () => {
      assert.strictEqual(db.get('nonexistent'), undefined);
    });

    it('should remove values with rm()', () => {
      db.set('foo', 'bar');
      db.rm('foo');
      assert.strictEqual(db.get('foo'), undefined);
    });

    it('should return correct size', () => {
      assert.strictEqual(db.size(), 0);
      db.set('a', 1);
      assert.strictEqual(db.size(), 1);
      db.set('b', 2);
      assert.strictEqual(db.size(), 2);
      db.rm('a');
      assert.strictEqual(db.size(), 1);
    });

    it('should execute callbacks for set operations', (done) => {
      db.set('key', 'value', (err) => {
        assert.ifError(err);
        done();
      });
    });

    it('should update values properly', () => {
      db.set('num', 1);
      db.update('num', (val) => val + 1);
      assert.strictEqual(db.get('num'), 2);
    });

    it('should iterate with forEach', () => {
      const data = { a: 1, b: 2, c: 3 };
      Object.entries(data).forEach(([k, v]) => db.set(k, v));

      const collected = {};
      db.forEach((k, v) => {
        collected[k] = v;
      });

      assert.deepStrictEqual(collected, data);
    });
  });

  describe('File Operations', () => {
    const TEST_DB_PATH = 'test.db';

    afterEach(() => {
      try { fs.unlinkSync(TEST_DB_PATH); } catch (e) {}
    });

    it('should emit load event', (done) => {
      const db = new dirty.Dirty(TEST_DB_PATH);
      db.on('load', (count) => {
        assert.strictEqual(count, 0);
        db.close();
        done();
      });
    });

    it('should persist data to disk', (done) => {
      const db = new dirty.Dirty(TEST_DB_PATH);
      db.on('load', () => {
        db.set('persistent', 'value', (err) => {
          assert.ifError(err);

          // Create new instance to verify persistence
          const db2 = new dirty.Dirty(TEST_DB_PATH);
          db2.on('load', () => {
            assert.strictEqual(db2.get('persistent'), 'value');
            db.close();
            db2.close();
            done();
          });
        });
      });
    });

    it('should handle file errors', (done) => {
      // Create read-only file
      fs.writeFileSync(TEST_DB_PATH, 'corrupted data', { mode: 0o444 });
      const db = new dirty.Dirty(TEST_DB_PATH);
      
      db.on('error', (err) => {
        assert(err instanceof Error);
        db.close();
        done();
      });
    });

    it('should emit drain event when queue is empty', (done) => {
      const db = new dirty.Dirty(TEST_DB_PATH);
      db.on('load', () => {
        db.set('key', 'value', () => {
          // This callback comes after the drain event
        });
        
        db.on('drain', () => {
          db.close();
          done();
        });
      });
    });

    it('should close properly', (done) => {
      const db = new dirty.Dirty(TEST_DB_PATH);
      db.on('load', () => {
        db.close();
        db.on('write_close', done);
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined values', (done) => {
      const db = new dirty.Dirty();
      db.set('undef', undefined, (err) => {
        assert.ifError(err);
        assert.strictEqual(db.get('undef'), undefined);
        done();
      });
    });

    it('should handle multiple callbacks for same key', (done) => {
      const db = new dirty.Dirty('test.db');
      let callbackCount = 0;
      
      const checkDone = () => {
        if (++callbackCount === 2) {
          db.close();
          done();
        }
      };

      db.on('load', () => {
        db.set('multi', 'value', checkDone);
        db.set('multi', 'value2', checkDone);
      });
    });
  });
});
