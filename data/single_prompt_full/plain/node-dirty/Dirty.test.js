const assert = require('assert');
const fs = require('fs');
const { EventEmitter } = require('events');
const dirty = require('dirty');
const path = require('path');

describe('Dirty', () => {
  let db;
  const testDbPath = path.join(__dirname, 'test.db');

  beforeEach(() => {
    // Remove test file if it exists
    try { fs.unlinkSync(testDbPath); } catch (err) {}
    db = new dirty.Dirty(testDbPath);
  });

  afterEach(() => {
    db.close();
    try { fs.unlinkSync(testDbPath); } catch (err) {}
  });

  describe('constructor', () => {
    it('should create an in-memory db when no path is provided', () => {
      const memDb = new dirty.Dirty();
      assert.ok(memDb instanceof EventEmitter);
      assert.strictEqual(memDb.path, undefined);
      memDb.close();
    });

    it('should create a file-based db when path is provided', () => {
      assert.ok(db instanceof EventEmitter);
      assert.strictEqual(db.path, testDbPath);
    });
  });

  describe('set/get', () => {
    it('should store and retrieve values', (done) => {
      db.set('key1', 'value1', (err) => {
        assert.ifError(err);
        assert.strictEqual(db.get('key1'), 'value1');
        done();
      });
    });

    it('should handle undefined values as removal', (done) => {
      db.set('key1', 'value1', (err) => {
        assert.ifError(err);
        db.set('key1', undefined, (err) => {
          assert.ifError(err);
          assert.strictEqual(db.get('key1'), undefined);
          done();
        });
      });
    });
  });

  describe('rm', () => {
    it('should remove keys', (done) => {
      db.set('key1', 'value1', (err) => {
        assert.ifError(err);
        db.rm('key1', (err) => {
          assert.ifError(err);
          assert.strictEqual(db.get('key1'), undefined);
          done();
        });
      });
    });
  });

  describe('size', () => {
    it('should return correct size', (done) => {
      assert.strictEqual(db.size(), 0);
      db.set('key1', 'value1', (err) => {
        assert.ifError(err);
        assert.strictEqual(db.size(), 1);
        db.rm('key1', (err) => {
          assert.ifError(err);
          assert.strictEqual(db.size(), 0);
          done();
        });
      });
    });
  });

  describe('forEach', () => {
    it('should iterate over all key-value pairs', (done) => {
      const testData = { key1: 'value1', key2: 'value2' };
      let count = 0;

      db.set('key1', testData.key1, (err) => {
        assert.ifError(err);
        db.set('key2', testData.key2, (err) => {
          assert.ifError(err);

          db.forEach((key, val) => {
            assert.strictEqual(val, testData[key]);
            count++;
          });

          assert.strictEqual(count, 2);
          done();
        });
      });
    });
  });

  describe('update', () => {
    it('should update existing values', (done) => {
      db.set('counter', 1, (err) => {
        assert.ifError(err);
        db.update('counter', (val) => val + 1, (err) => {
          assert.ifError(err);
          assert.strictEqual(db.get('counter'), 2);
          done();
        });
      });
    });
  });

  describe('close', () => {
    it('should close streams only after draining', (done) => {
      db.set('key1', 'value1', () => {
        db.close();
        db.once('write_close', () => {
          assert.strictEqual(db._writeStream, null);
          assert.strictEqual(db._readStream, null);
          done();
        });
      });
    });
  });

  describe('_load', () => {
    it('should emit load event for in-memory db', (done) => {
      const memDb = new dirty.Dirty();
      memDb.once('load', (size) => {
        assert.strictEqual(size, 0);
        memDb.close();
        done();
      });
    });

    it('should handle corrupt data errors', (done) => {
      fs.writeFileSync(testDbPath, 'corrupt data\n');
      const corruptDb = new dirty.Dirty(testDbPath);
      corruptDb.once('error', (err) => {
        assert.ok(err.message.includes('Could not load corrupted row'));
        corruptDb.close();
        done();
      });
    });
  });
});
