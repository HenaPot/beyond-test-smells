const assert = require('assert');
const dirty = require('dirty');
const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');

describe('Dirty', () => {
  describe('constructor', () => {
    it('should create an in-memory db when no path provided', () => {
      const db = new dirty.Dirty();
      assert(db instanceof EventEmitter);
      assert.strictEqual(db.path, undefined);
    });

    it('should create a file-backed db when path provided', () => {
      const db = new dirty.Dirty('test.db');
      assert(db instanceof EventEmitter);
      assert.strictEqual(db.path, 'test.db');
    });
  });

  describe('basic operations', () => {
    let db;
    beforeEach(() => {
      db = new dirty.Dirty(); // in-memory for simpler testing
    });

    it('should set and get values', () => {
      db.set('foo', 'bar');
      assert.strictEqual(db.get('foo'), 'bar');
    });

    it('should handle undefined values', () => {
      db.set('foo', undefined);
      assert.strictEqual(db.get('foo'), undefined);
    });

    it('should remove values with rm()', () => {
      db.set('foo', 'bar');
      db.rm('foo');
      assert.strictEqual(db.get('foo'), undefined);
    });

    it('should update values', () => {
      db.set('counter', 1);
      db.update('counter', v => v + 1);
      assert.strictEqual(db.get('counter'), 2);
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

    it('should iterate with forEach', () => {
      db.set('a', 1);
      db.set('b', 2);
      const collected = [];
      db.forEach((k, v) => collected.push([k, v]));
      assert.deepStrictEqual(collected, [['a', 1], ['b', 2]]);
    });
  });

  describe('async behavior', () => {
    let db;
    beforeEach(() => {
      db = new dirty.Dirty(); // in-memory for simpler testing
    });

    it('should call set callback', (done) => {
      db.set('key', 'value', (err) => {
        assert.ifError(err);
        done();
      });
    });

    it('should emit drain event', (done) => {
      db.on('drain', () => done());
      db.set('key', 'value');
    });

    it('should call rm callback', (done) => {
      db.rm('key', (err) => {
        assert.ifError(err);
        done();
      });
    });
  });

  describe('file persistence', () => {
    const testFile = path.join(__dirname, 'test-persist.db');
    
    afterEach(() => {
      if (fs.existsSync(testFile)) {
        fs.unlinkSync(testFile);
      }
    });

    it('should emit load event for new file', (done) => {
      const db = new dirty.Dirty(testFile);
      db.on('load', (count) => {
        assert.strictEqual(count, 0);
        done();
      });
    });

    it('should persist data to file', (done) => {
      const db1 = new dirty.Dirty(testFile);
      db1.on('load', () => {
        db1.set('persistent', 'value', (err) => {
          assert.ifError(err);
          
          const db2 = new dirty.Dirty(testFile);
          db2.on('load', () => {
            assert.strictEqual(db2.get('persistent'), 'value');
            done();
          });
        });
      });
    });

    it('should handle file errors', (done) => {
      // Create read-only file
      fs.writeFileSync(testFile, 'invalid json', { mode: 0o444 });
      
      const db = new dirty.Dirty(testFile);
      db.on('error', (err) => {
        assert(err);
        done();
      });
    });
  });

  describe('close', () => {
    it('should close immediately when no operations pending', (done) => {
      const db = new dirty.Dirty();
      db.close();
      db.on('write_close', () => done());
    });

    it('should wait for drain before closing', (done) => {
      const db = new dirty.Dirty('test-close.db');
      db.on('load', () => {
        db.set('key', 'value'); // no callback to keep it pending
        db.close();
        
        let closed = false;
        db.on('write_close', () => {
          closed = true;
        });

        db.on('drain', () => {
          assert(closed);
          done();
        });
      });
    });
  });
});
