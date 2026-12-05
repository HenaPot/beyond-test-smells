const assert = require('assert');
const JSZip = require('jszip');
const jszip = new JSZip();

describe('JSZip.prototype.folder', function() {
  it('should return the same instance when no argument is provided', function() {
    const result = jszip.folder();
    assert.strictEqual(result, jszip);
  });

  it('should return a filtered set of folders when a regex is provided', function() {
    // Setup: create some folders
    const zip = new JSZip();
    zip.folder('test1');
    zip.folder('test2');
    zip.folder('nottest').file('file.txt', 'content');
    
    const regex = /^test/;
    const result = zip.folder(regex);
    
    // Check if it contains only folders matching the regex
    const files = result.files;
    assert.strictEqual(Object.keys(files).length, 2);
    assert.ok('test1/' in files);
    assert.ok('test2/' in files);
    assert.ok(!('nottest/' in files));
  });

  it('should create a new folder when a string name is provided', function() {
    const zip = new JSZip();
    const folderName = 'new-folder';
    const result = zip.folder(folderName);
    
    // Check if folder was created in original zip
    assert.ok(folderName + '/' in zip.files);
    
    // Check if result has the new folder as root
    assert.strictEqual(result.root, folderName + '/');
    
    // Check that adding to the result adds to the subfolder
    result.file('test.txt', 'content');
    assert.ok(folderName + '/test.txt' in zip.files);
  });

  it('should allow chaining of folder creation', function() {
    const zip = new JSZip();
    const result = zip.folder('parent').folder('child');
    
    // Check folder structure
    assert.ok('parent/' in zip.files);
    assert.ok('parent/child/' in zip.files);
    
    // Check result's root is correct
    assert.strictEqual(result.root, 'parent/child/');
    
    // Check adding files goes to correct location
    result.file('file.txt', 'content');
    assert.ok('parent/child/file.txt' in zip.files);
  });

  it('should handle empty string as folder name', function() {
    const zip = new JSZip();
    const result = zip.folder('');
    
    // Should act the same as no argument
    assert.strictEqual(result, zip);
  });

  it('should handle folder names with trailing slashes', function() {
    const zip = new JSZip();
    const result = zip.folder('test/');
    
    // Should normalize the name
    assert.ok('test/' in zip.files);
    assert.strictEqual(result.root, 'test/');
  });
});
