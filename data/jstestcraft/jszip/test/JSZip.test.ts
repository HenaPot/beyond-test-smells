// /test/index.test.js

const assert = require('assert');
const path = require('path');
const JSZip = require('/UT/dataset/jszip/lib/index.js');

describe('JSZip', function () {

    describe('Constructor', function () {
        it('should create an instance of JSZip with new', function () {
            const zip = new JSZip();
            assert.ok(zip instanceof JSZip);
        });

        it('should create an instance of JSZip without new', function () {
            // This test checks if calling JSZip without new still returns a new instance
            const zip = JSZip();
            assert.ok(zip instanceof JSZip);
        });

        it('should throw error if called with arguments', function () {
            assert.throws(
                () => new JSZip('arg1'),
                {
                    name: 'Error',
                    message: 'The constructor with parameters has been removed in JSZip 3.0, please check the upgrade guide.'
                }
            );
        });
    });

    describe('Initial State', function () {
        let zip;
        beforeEach(function () {
            zip = new JSZip();
        });

        it('should have an empty files object', function () {
            assert.deepStrictEqual(zip.files, Object.create(null));
        });

        it('should have a null comment', function () {
            assert.strictEqual(zip.comment, null);
        });

        it('should have an empty root string', function () {
            assert.strictEqual(zip.root, '');
        });
    });

    describe('clone Method', function () {
        let zip;
        beforeEach(function () {
            zip = new JSZip();
        });

        it('should clone an empty JSZip instance', function () {
            const clone = zip.clone();
            assert.ok(clone instanceof JSZip);
            assert.deepStrictEqual(clone.files, zip.files);
            assert.strictEqual(clone.comment, zip.comment);
            assert.strictEqual(clone.root, zip.root);
        });

        it('should clone a JSZip instance maintaining non-function properties', function () {
            // Simulating some state in the original JSZip instance
            zip.files['file.txt'] = { content: 'Hello, World!' };
            zip.comment = 'This is a comment';
            zip.root = '/';

            const clone = zip.clone();

            assert.ok(clone instanceof JSZip);

            // Check that non-function properties are cloned correctly
            assert.deepStrictEqual(clone.files, zip.files);
            assert.strictEqual(clone.comment, zip.comment);
            assert.strictEqual(clone.root, zip.root);

            // Ensure they are different objects, not references to the same one
            assert.notStrictEqual(clone.files, zip.files);
            assert.notStrictEqual(clone, zip);
        });
    });

    describe('Edge Cases', function () {

        it('should handle inheritance issues (e.g., toString overriding)', function () {
            const zip = new JSZip();
            zip.files['toString'] = 'fake';
            assert.strictEqual(typeof zip.files.toString, 'string');
            assert.strictEqual(zip.files.toString, 'fake');
        });

        // Potential memory DoS simulation test
        it('should handle large file datasets without memory overflow', function () {
            const zip = new JSZip();
            for (let i = 0; i < 10000; i++) {
                zip.files[`file${i}`] = { content: `content of file${i}` };
            }
            assert.strictEqual(Object.keys(zip.files).length, 10000);
        });
    });
});