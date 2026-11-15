const assert = require('assert');
const sinon = require('sinon');
const proxyquire = require('proxyquire');
const chalk = require('chalk');

// Assuming the code snippet is located in a file at the specified path
const run = proxyquire('/UT/dataset/yo/lib/routes/run.js', {
  chalk: {
    yellow: (text) => text,
    dim: (text) => text,
    blue: (text) => text,
  },
});

describe('Run Function Tests', function () {
  let appMock, name, baseName, namespaceToNameStub;

  beforeEach(function () {
    baseName = 'testBaseName';
    name = 'testName';
    namespaceToNameStub = sinon.stub().returns(baseName);

    appMock = {
      conf: {
        get: sinon.stub().returns({}),
        set: sinon.stub(),
      },
      env: {
        run: sinon.stub().resolves('run-result'),
      },
    };

    // Use proxyquire to replace dependencies
    run.__set__('namespaceToName', namespaceToNameStub);
  });

  it('should log the correct message', async function () {
    const consoleStub = sinon.stub(console, 'log');

    await run(appMock, name);

    assert.strictEqual(namespaceToNameStub.calledWith(name), true);
    assert.strictEqual(consoleStub.calledOnce, true);
    assert.ok(consoleStub.calledWithMatch(
      '\nMake sure you are in the directory you want to scaffold into.' +
      '\nThis generator can also be run with: yo testBaseName\n'
    ));

    consoleStub.restore();
  });

  it('should increment generator run count correctly', async function () {
    const mockRunCount = {};
    appMock.conf.get.returns(mockRunCount);

    await run(appMock, name);

    assert.strictEqual(mockRunCount[baseName], 1);
    assert.strictEqual(appMock.conf.set.calledOnce, true);
    assert.strictEqual(appMock.conf.set.calledWith('generatorRunCount', mockRunCount), true);
  });

  it('should handle existing generator run count', async function () {
    const mockRunCount = { [baseName]: 2 };
    appMock.conf.get.returns(mockRunCount);

    await run(appMock, name);

    assert.strictEqual(mockRunCount[baseName], 3);
    assert.strictEqual(appMock.conf.set.calledOnce, true);
    assert.strictEqual(appMock.conf.set.calledWith('generatorRunCount', mockRunCount), true);
  });

  it('should run the environment with the correct name', async function () {
    const result = await run(appMock, name);

    assert.strictEqual(appMock.env.run.calledOnce, true);
    assert.strictEqual(appMock.env.run.calledWith(name), true);
    assert.strictEqual(result, 'run-result');
  });

  it('should throw an error if namespaceToName function fails', async function () {
    namespaceToNameStub.throws(new Error('Failed conversion'));

    await assert.rejects(
      run(appMock, name),
      {
        name: 'Error',
        message: 'Failed conversion'
      }
    );
  });

  it('should throw an error if app.env.run rejects', async function () {
    appMock.env.run.rejects(new Error('Run failed'));

    await assert.rejects(
      run(appMock, name),
      {
        name: 'Error',
        message: 'Run failed'
      }
    );
  });
});