// Import the necessary modules
const assert = require('assert');
const fs = require('fs/promises'); // Use promises for async fs operations
const path = require('path');

// Import the function to be tested
const { utimesMillis } = require('/UT/dataset/node-fs-extra/lib/util/utimes.js');

// Define the test suite
describe('utimesMillis', function() {
  
  // Variables for mock paths and time values
  const mockPath = path.resolve(__dirname, 'mockFile.txt');
  const validAtime = new Date();
  const validMtime = new Date();

  // Setup: Create mock files before tests
  before(async function() {
    await fs.writeFile(mockPath, 'test content');
  });

  // Teardown: Remove mock files after tests
  after(async function() {
    await fs.unlink(mockPath);
  });

  // Test for successful update of times
  it('should update the atime and mtime of the file', async function() {
    await utimesMillis(mockPath, validAtime, validMtime);
    const stats = await fs.stat(mockPath);
    assert.strictEqual(stats.atime.getTime(), validAtime.getTime(), 'Access time should match');
    assert.strictEqual(stats.mtime.getTime(), validMtime.getTime(), 'Modification time should match');
  });

  // Test for handling invalid path
  it('should throw an error for invalid path', async function() {
    try {
      await utimesMillis('invalid_path.txt', validAtime, validMtime);
      assert.fail('Expected error was not thrown');
    } catch (err) {
      assert.ok(err instanceof Error, 'Error should be an instance of Error');
    }
  });

  // Test for invalid atime/mtime types
  it('should throw an error for invalid atime/mtime', async function() {
    try {
      await utimesMillis(mockPath, 'invalid_atime', 'invalid_mtime');
      assert.fail('Expected error was not thrown');
    } catch (err) {
      assert.ok(err instanceof Error, 'Error should be an instance of Error');
    }
  });

  // Edge case: both atime and mtime as null
  it('should handle null atime and mtime without throwing error', async function() {
    await utimesMillis(mockPath, null, null);
    const stats = await fs.stat(mockPath);
    assert.ok(stats, 'File stats should be retrievable');
  });

  // Test for handling file close error
  it('should throw an error if closing the file descriptor fails', async function() {
    const originalClose = fs.close;
    fs.close = async () => { throw new Error('Mock close error'); };
    
    try {
      await utimesMillis(mockPath, validAtime, validMtime);
      assert.fail('Expected error was not thrown');
    } catch (err) {
      assert.strictEqual(err.message, 'Mock close error', 'Error message should match');
    } finally {
      fs.close = originalClose; // Restore the original function
    }
  });
});