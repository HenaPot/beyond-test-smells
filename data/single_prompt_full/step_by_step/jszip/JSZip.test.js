const assert = require('assert');
const JSZip = require('jszip');

describe('JSZip Constructor', function() {
    it('should work with new operator', function() {
        const zip = new JSZip();
        assert.ok(zip instanceof JSZip);
    });

    it('should work without new operator', function() {
        const zip = JSZip();
        assert.ok(zip instanceof JSZip);
    });

    it('should throw error when called with arguments', function() {
        assert.throws(() => new JSZip('arg'), Error);
        assert.throws(() => new JSZip(123), Error);
        assert.throws(() => new JSZip({}), Error);
        assert.throws(() => JSZip('arg'), Error);
    });

    it('should initialize with correct defaults', function() {
        const zip = new JSZip();
        assert.deepStrictEqual(zip.files, Object.create(null));
        assert.strictEqual(zip.comment, null);
        assert.strictEqual(zip.root, "");
    });

    it('should have files object with null prototype', function() {
        const zip = new JSZip();
        assert.strictEqual(Object.getPrototypeOf(zip.files), null);
        zip.files['toString'] = 'test';
        assert.strictEqual(zip.files.toString, 'test');
        assert.strictEqual(Object.prototype.toString.call(zip.files), '[object Object]');
    });

    describe('clone()', function() {
        it('should create a shallow copy', function() {
            const zip = new JSZip();
            zip.comment = 'test';
            zip.root = 'root';
            zip.files['test.txt'] = { data: 'content' };
            
            const clone = zip.clone();
            
            assert.notStrictEqual(clone, zip);
            assert.strictEqual(clone.comment, zip.comment);
            assert.strictEqual(clone.root, zip.root);
            assert.deepStrictEqual(clone.files, zip.files);
            assert.strictEqual(Object.getPrototypeOf(clone.files), null);
            
            // Should not copy methods
            assert.strictEqual(typeof clone.clone, 'undefined');
        });

        it('should not share references with original', function() {
            const zip = new JSZip();
            const clone = zip.clone();
            
            clone.comment = 'new comment';
            clone.root = 'new root';
            clone.files['new.txt'] = {};
            
            assert.notStrictEqual(zip.comment, clone.comment);
            assert.notStrictEqual(zip.root, clone.root);
            assert.notDeepStrictEqual(zip.files, clone.files);
        });
    });

    it('should not enumerate properties in for...in', function() {
        const zip = new JSZip();
        const props = [];
        
        for (const prop in zip) {
            props.push(prop);
        }
        
        // Only expect to see the root property (files is non-enumerable)
        assert.deepStrictEqual(props, ['root']);
    });
});
