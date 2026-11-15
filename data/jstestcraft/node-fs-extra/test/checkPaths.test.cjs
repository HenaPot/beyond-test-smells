// Import dependencies
const assert = require('assert');
const path = require('path');
const sinon = require('sinon');

// Import the function to be tested
const { checkPaths } = require('/UT/dataset/node-fs-extra/lib/util/stat.js');

// Mocked helper functions
const getStats = sinon.stub();
const areIdentical = sinon.stub();
const isSrcSubdir = sinon.stub();
const errMsg = sinon.stub();

// Mock path.basename
sinon.stub(path, 'basename').callsFake((p) => p.split('/').pop());

// Test suite
describe('checkPaths', function() {
  beforeEach(function() {
    // Reset mocks before each test
    sinon.reset();
  });

  it('should throw an error if source and destination are identical', async function() {
    getStats.resolves({ srcStat: { isDirectory: () => false }, destStat: { isDirectory: () => false } });
    areIdentical.returns(true);

    await assert.rejects(
      checkPaths('src/file.txt', 'dest/file.txt', 'copy', {}),
      new Error('Source and destination must not be the same.')
    );
  });

  it('should return with isChangingCase true if only case is changing in move operation', async function() {
    getStats.resolves({ srcStat: { isDirectory: () => false }, destStat: { isDirectory: () => false } });
    areIdentical.returns(true);
    
    const result = await checkPaths('path/file.txt', 'path/FILE.txt', 'move', {});
    assert.deepStrictEqual(result, { srcStat: { isDirectory: () => false }, destStat: { isDirectory: () => false }, isChangingCase: true });
  });

  it('should throw an error if trying to overwrite a directory with a non-directory', async function() {
    getStats.resolves({ srcStat: { isDirectory: () => false }, destStat: { isDirectory: () => true } });

    await assert.rejects(
      checkPaths('src/file.txt', 'dest/dir', 'copy', {}),
      new Error(`Cannot overwrite directory 'dest/dir' with non-directory 'src/file.txt'.`)
    );
  });

  it('should throw an error if trying to overwrite a non-directory with a directory', async function() {
    getStats.resolves({ srcStat: { isDirectory: () => true }, destStat: { isDirectory: () => false } });

    await assert.rejects(
      checkPaths('src/dir', 'dest/file.txt', 'copy', {}),
      new Error(`Cannot overwrite non-directory 'dest/file.txt' with directory 'src/dir'.`)
    );
  });

  it('should throw an error if source is a subdirectory of destination', async function() {
    getStats.resolves({ srcStat: { isDirectory: () => true }, destStat: null });
    isSrcSubdir.returns(true);
    errMsg.returns('error message');

    await assert.rejects(
      checkPaths('src/dir', 'src/dir/sub', 'copy', {}),
      new Error('error message')
    );
  });

  it('should return the stats when paths are valid and non-identical', async function() {
    getStats.resolves({ srcStat: { isDirectory: () => false }, destStat: null });
    isSrcSubdir.returns(false);

    const result = await checkPaths('src/file.txt', 'dest/file.txt', 'copy', {});
    assert.deepStrictEqual(result, { srcStat: { isDirectory: () => false }, destStat: null });
  });

  // Add more test cases for edge cases if needed based on real-world scenarios
});