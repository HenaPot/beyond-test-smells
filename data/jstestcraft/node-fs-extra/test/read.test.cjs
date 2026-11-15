// Import necessary modules
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { read } = require(path.resolve('/UT/dataset/node-fs-extra/lib/fs/index.js'));

// Test suite for read function
describe('read', function() {
    let fd;

    // Setup: Create a temporary file and open it for reading
    before(function(done) {
        fs.writeFileSync('testfile.txt', 'Hello World', 'utf8');
        fs.open('testfile.txt', 'r', (err, fileDescriptor) => {
            if (err) return done(err);
            fd = fileDescriptor;
            done();
        });
    });

    // Teardown: Close the file descriptor and remove the temporary file
    after(function(done) {
        fs.close(fd, (err) => {
            if (err) return done(err);
            fs.unlink('testfile.txt', done);
        });
    });

    it('should read data using callback without error', function(done) {
        const buffer = Buffer.alloc(11);
        read(fd, buffer, 0, buffer.length, 0, function(err, bytesRead, buffer) {
            assert.ifError(err);
            assert.strictEqual(bytesRead, 11);
            assert.strictEqual(buffer.toString(), 'Hello World');
            done();
        });
    });

    it('should return a promise that resolves with read data', async function() {
        const buffer = Buffer.alloc(11);
        const result = await read(fd, buffer, 0, buffer.length, 0);
        assert.strictEqual(result.bytesRead, 11);
        assert.strictEqual(result.buffer.toString(), 'Hello World');
    });

    it('should handle zero length read', async function() {
        const buffer = Buffer.alloc(0);
        const result = await read(fd, buffer, 0, 0, 0);
        assert.strictEqual(result.bytesRead, 0);
        assert.strictEqual(result.buffer.length, 0);
    });

    it('should throw error on invalid file descriptor', function(done) {
        const buffer = Buffer.alloc(11);
        read(-1, buffer, 0, buffer.length, 0, function(err) {
            assert.ok(err instanceof Error);
            done();
        });
    });

    it('should reject promise on invalid file descriptor', async function() {
        const buffer = Buffer.alloc(11);
        await assert.rejects(read(-1, buffer, 0, buffer.length, 0), Error);
    });

    it('should handle negative offset', function(done) {
        const buffer = Buffer.alloc(11);
        read(fd, buffer, -1, buffer.length, 0, function(err) {
            assert.ok(err instanceof Error);
            done();
        });
    });

    it('should manage incorrect buffer type', async function() {
        await assert.rejects(read(fd, null, 0, 11, 0), {
            name: 'TypeError'
        });
    });

    it('should reject promise on out of bounds position', async function() {
        const buffer = Buffer.alloc(11);
        await assert.rejects(read(fd, buffer, 0, buffer.length, 100), Error);
    });
});