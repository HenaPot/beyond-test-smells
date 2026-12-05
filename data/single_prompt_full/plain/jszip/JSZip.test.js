const assert = require('assert');
const JSZip = require('jszip');

describe('JSZip', function() {
  describe('Constructor', function() {
    it('should create instance when called with new', function() {
      const zip = new JSZip();
      assert.ok(zip instanceof JSZip);
    });

    it('should create instance when called without new', function() {
      const zip = JSZip();
      assert.ok(zip instanceof JSZip);
    });

    it('should throw error when called with parameters', function() {
      assert.throws(() => {
        new JSZip('invalid');
      }, {
        name: 'Error',
        message: 'The constructor with parameters has been removed in JSZip 3.0, please check the upgrade guide.'
      });
    });

    it('should initialize with empty files object', function() {
      const zip = new JSZip();
      assert.deepStrictEqual(zip.files, Object.create(null));
    });

    it('should initialize with null comment', function() {
      const zip = new JSZip();
      assert.strictEqual(zip.comment, null);
    });

    it('should initialize with empty root string', function() {
      const zip = new JSZip();
      assert.strictEqual(zip.root, '');
    });
  });

  describe('clone()', function() {
    it('should return a new JSZip instance', function() {
      const zip = new JSZip();
      const clone = zip.clone();
      assert.ok(clone instanceof JSZip);
      assert.notStrictEqual(zip, clone);
    });

    it('should copy all non-function properties', function() {
      const zip = new JSZip();
      zip.files['test.txt'] = { name: 'test.txt' };
      zip.comment = 'test comment';
      zip.root = 'test/';

      const clone = zip.clone();
      
      assert.deepStrictEqual(clone.files, zip.files);
      assert.strictEqual(clone.comment, zip.comment);
      assert.strictEqual(clone.root, zip.root);
    });

    it('should not copy function properties', function() {
      const zip = new JSZip();
      zip.someFunction = function() {};
      
      const clone = zip.clone();
      assert.strictEqual(typeof clone.someFunction, 'undefined');
    });

    it('should have independent properties from original', function() {
      const zip = new JSZip();
      const clone = zip.clone();
      
      clone.files['test.txt'] = { name: 'test.txt' };
      clone.comment = 'modified';
      clone.root = 'changed/';
      
      assert.deepStrictEqual(zip.files, Object.create(null));
      assert.strictEqual(zip.comment, null);
      assert.strictEqual(zip.root, '');
    });
  });

  describe('files object', function() {
    it('should have null prototype', function() {
      const zip = new JSZip();
      assert.strictEqual(Object.getPrototypeOf(zip.files), null);
    });

    it('should not have Object.prototype properties', function() {
      const zip = new JSZip();
      assert.strictEqual('toString' in zip.files, false);
    });
  });
});
