const path = require('path');
const fs = require('fs');
let chai;
        let expect;

        before(async () => {
            chai = await import('chai');
            expect = chai.expect;
        });
const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('_writeFile', function() {
  // Increase timeout for file operations
  this.timeout(5000);

  const testFilePath = path.join('/UT/dataset/node-jsonfile', 'test-write.json');
  const mockFs = {
    writeFile: sinon.stub().yields(null)
  };

  let _writeFile;
  let universalifyStub;

  beforeEach(() => {
    // Clear any existing files before each test
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }

    universalifyStub = {
      fromCallback: sinon.stub().returns(sinon.stub().resolves())
    };

    // Proxyquire to inject our mock fs and universalify
    _writeFile = proxyquire('/UT/dataset/node-jsonfile/index.js', {
      universalify: universalifyStub,
      fs: mockFs
    })._writeFile;
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should write file successfully with default options', async () => {
    const testObj = { key: 'value' };
    
    await _writeFile(testFilePath, testObj);
    
    expect(universalifyStub.fromCallback.calledOnce).to.be.true;
    expect(universalifyStub.fromCallback.firstCall.args[0]).to.equal(mockFs.writeFile);
  });

  it('should use custom fs implementation when provided in options', async () => {
    const customFs = { writeFile: sinon.stub().yields(null) };
    const testObj = { key: 'value' };
    
    await _writeFile(testFilePath, testObj, { fs: customFs });
    
    expect(universalifyStub.fromCallback.calledOnce).to.be.true;
    expect(universalifyStub.fromCallback.firstCall.args[0]).to.equal(customFs.writeFile);
  });

  it('should pass through options to writeFile', async () => {
    const testObj = { key: 'value' };
    const options = { encoding: 'utf8', flag: 'w' };
    
    await _writeFile(testFilePath, testObj, options);
    
    expect(universalifyStub.fromCallback().calledWithExactly(
      testFilePath,
      sinon.match.string,
      options
    )).to.be.true;
  });

  it('should handle writeFile errors', async () => {
    const error = new Error('Write failed');
    universalifyStub.fromCallback.returns(sinon.stub().rejects(error));
    
    try {
      await _writeFile(testFilePath, {});
      throw new Error('Should have thrown');
    } catch (err) {
      expect(err).to.equal(error);
    }
  });

  it('should handle absolute paths correctly', async () => {
    const absolutePath = path.resolve('/absolute/path/test.json');
    await _writeFile(absolutePath, {});
    
    expect(universalifyStub.fromCallback().calledWithExactly(
      absolutePath,
      sinon.match.string,
      sinon.match.object
    )).to.be.true;
  });

  it('should handle special characters in file path', async () => {
    const specialPath = path.join('/UT/dataset/node-jsonfile', 'test-äöüß.json');
    await _writeFile(specialPath, {});
    
    expect(universalifyStub.fromCallback().calledWithExactly(
      specialPath,
      sinon.match.string,
      sinon.match.object
    )).to.be.true;
  });

  it('should handle empty object', async () => {
    await _writeFile(testFilePath, {});
    
    expect(universalifyStub.fromCallback().calledWithExactly(
      testFilePath,
      '{}',
      sinon.match.object
    )).to.be.true;
  });

  it('should handle complex objects', async () => {
    const complexObj = {
      date: new Date(),
      fn: function() {},
      undef: undefined,
      infinity: Infinity
    };
    
    await _writeFile(testFilePath, complexObj);
    
    expect(universalifyStub.fromCallback().calledWithExactly(
      testFilePath,
      sinon.match.string,
      sinon.match.object
    )).to.be.true;
  });
});