const assert = require('assert');
const path = require('path');
const fsp = require('fs').promises;
const { NoFilesFoundError, globMultiSearch, isGlobPattern, globParent, normalizeToPosix } = require('/UT/dataset/eslint/lib/eslint/eslint-helpers.js');

// Mock imports for tests
const mockFs = {
  stat: fsp.stat
};

const mockGlobMultiSearch = async ({ searches }) => {
  const results = [];
  for (const [base, { patterns }] of searches.entries()) {
    patterns.forEach(pattern => {
      if (pattern.includes('match')) {
        results.push(path.join(base, pattern));
      }
    });
  }
  return results;
};

// Mock error
class MockNoFilesFoundError extends Error {
  constructor(pattern, globInputPaths) {
    super(`No files found for pattern ${pattern} with globInputPaths=${globInputPaths}`);
    this.name = 'NoFilesFoundError';
    this.pattern = pattern;
  }
}

describe('findFiles', function() {
  const originalGlobMultiSearch = globMultiSearch;
  const originalStat = fsp.stat;

  beforeEach(() => {
    globMultiSearch = mockGlobMultiSearch;
    fsp.stat = mockFs.stat;
  });

  afterEach(() => {
    globMultiSearch = originalGlobMultiSearch;
    fsp.stat = originalStat;
  });

  it('should resolve with file paths if direct file paths are provided', async function() {
    const patterns = ['file1.js', 'file2.js'];
    const cwd = '/test';
    fsp.stat = async filePath => ({
      isFile: () => true,
      isDirectory: () => false
    });

    const results = await findFiles({ patterns, cwd, globInputPaths: false });
    assert.deepStrictEqual(results, ['/test/file1.js', '/test/file2.js']);
  });

  it('should resolve with directory paths if direct directories are provided', async function() {
    const patterns = ['dir1', 'dir2'];
    const cwd = '/test';
    fsp.stat = async filePath => ({
      isFile: () => false,
      isDirectory: () => true
    });

    const results = await findFiles({ patterns, cwd, globInputPaths: false });
    assert.deepStrictEqual(results, [
      '/test/dir1/match/**',
      '/test/dir2/match/**'
    ]);
  });

  it('should throw NoFilesFoundError if unmatched pattern with errorOnUnmatchedPattern is true', async function() {
    const patterns = ['nonexistent'];
    const cwd = '/test';
    fsp.stat = async () => { throw new Error('File not found'); };

    await assert.rejects(
      findFiles({
        patterns,
        cwd,
        globInputPaths: false,
        errorOnUnmatchedPattern: true
      }),
      MockNoFilesFoundError
    );
  });

  it('should handle glob patterns when globInputPaths is true', async function() {
    const patterns = ['*.js'];
    const cwd = '/test';
    fsp.stat = async () => { throw new Error('File not found'); };

    const results = await findFiles({
      patterns,
      cwd,
      globInputPaths: true
    });

    assert.deepStrictEqual(results, ['/test/match/*.js']);
  });

  it('should return unique results after processing all patterns', async function() {
    const patterns = ['file1.js', '*.js'];
    const cwd = '/test';
    fsp.stat = async filePath => ({
      isFile: () => filePath.includes('file'),
      isDirectory: () => false
    });

    const results = await findFiles({
      patterns,
      cwd,
      globInputPaths: true
    });

    assert.deepStrictEqual(results, ['/test/file1.js', '/test/match/*.js']);
  });

  it('should handle invalid types gracefully', async function() {
    const patterns = [123, null, undefined];
    const cwd = '/test';
    fsp.stat = async () => { throw new Error('File not found'); };

    const results = await findFiles({
      patterns,
      cwd,
      globInputPaths: false,
      errorOnUnmatchedPattern: false
    });

    assert.deepStrictEqual(results, []);
  });
});