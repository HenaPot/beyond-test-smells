const assert = require('assert');
const dirty = require('dirty');
const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');

describe('Dirty', () => {
  let db;
  const testDbPath = path.join(__dirname, 'test.db');

  beforeEach(() => {
    // Ensure clean state for each test
    try { fs.unlinkSync(testDbPath); } catch (e) {}
    db = new dirty.Dirty(testDbPath);
  });

  afterEach(() => {
    db.close();
    try { fs.unlinkSync(testDbPath); } catch (e) {}
  });

  describe('constructor', () => {
    it('should create an instance of Dirty and EventEmitter', () => {
      assert(db instanceof dirty.Dirty);
      assert(db instanceof EventEmitter);
    });

    it('should initialize with empty data', () => {
      assert.strictEqual(db.size(), 0);
    });

    it('should work with in-memory only when no path provided', (done) => {
      const memDb = new dirty.Dirty();
      memDb.on('load', () => {
        assert.strictEqual(memDb.size(), 0);
        done();
      });
    });
  });

  describe('set()', () => {
    it('should store a value', (done) => {
      db.set('key1', 'value1', (err) => {
        assert.ifError(err);
        assert.strictEqual(db.get('key1'), 'value1');
        done();
      });
    });

    it('should delete when value is undefined', (done) => {
      db.set('key1', 'value1', (err) => {
        assert.ifError(err);
        db.set('key1', undefined, (err) => {
          assert.ifError(err);
          assert.strictEqual(db.get('key1'), undefined);
          done();
        });
      });
    });

    it('should emit drain event when queue is processed', (done) => {
      db.once('drain', () => {
        assert.strictEqual(db.size(), 1);
        done();
      });
      db.set('key1', 'value1');
    });
  });

  describe('get()', () => {
    it('should return undefined for non-existent key', () => {
      assert.strictEqual(db.get('nonexistent'), undefined);
    });

    it('should return the stored value', (done) => {
      db.set('key1', { complex: 'object' }, (err) => {
        assert.ifError(err);
        assert.deepStrictEqual(db.get('key1'), { complex: 'object' });
        done();
      });
    });
  });

  describe('size()', () => {
    it('should return the correct size', (done) => {
      assert.strictEqual(db.size(), 0);
      db.set('key1', 'val1', (err) => {
        assert.ifError(err);
        assert.strictEqual(db.size(), 1);
        db.set('key2', 'val2', (err) => {
          assert.ifError(err);
          assert.strictEqual(db.size(), 2);
          done();
        });
      });
    });
  });

  describe('rm()', () => {
    it('should remove a key', (done) => {
      db.set('key1', 'val1', (err) => {
        assert.ifError(err);
        db.rm('key1', (err) => {
          assert.ifError(err);
          assert.strictEqual(db.get('key1'), undefined);
          assert.strictEqual(db.size(), 0);
          done();
        });
      });
    });
  });

  describe('forEach()', () => {
    it('should iterate over all key-value pairs', (done) => {
      const testData = { key1: 'val1', key2: 'val2', key3: 'val3' };
      let count = 0;
      
      db.set('key1', 'val1', (err) => {
        assert.ifError(err);
        db.set('key2', 'val2', (err) => {
          assert.ifError(err);
          db.set('key3', 'val3', (err) => {
            assert.ifError(err);
            
            db.forEach((key, val) => {
              assert.strictEqual(val, testData[key]);
              count++;
            });
            
            assert.strictEqual(count, 3);
            done();
          });
        });
      });
    });

    it('should stop iteration when callback returns false', (done) => {
      db.set('key1', 'val1', (err) => {
        assert.ifError(err);
        db.set('key2', 'val2', (err) => {
          assert.ifError(err);
          db.set('key3', 'val3', (err) => {
            assert.ifError(err);
            
            let count = 0;
            db.forEach((key, val) => {
              count++;
              return false; // Stop after first iteration
            });
            
            assert.strictEqual(count, 1);
            done();
          });
        });
      });
    });
  });

  describe('update()', () => {
    it('should update existing value', (done) => {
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

  describe('close()', () => {
    it('should close streams after drain', (done) => {
      db.set('key1', 'val1');
      db.set('key2', 'val2');
      
      db.once('write_close', () => {
        assert.strictEqual(db._writeStream, null);
        done();
      });
      
      db.once('read_close', () => {
        assert.strictEqual(db._readStream, null);
      });
      
      db.close();
    });
  });

  describe('persistence', () => {
    it('should persist data between instances', (done) => {
      db.set('persistent', 'data', (err) => {
        assert.ifError(err);
        db.close(() => {
          const newDb = new dirty.Dirty(testDbPath);
          newDb.on('load', () => {
            assert.strictEqual(newDb.get('persistent'), 'data');
            newDb.close();
            done();
          });
        });
      });
    });
  });
});
