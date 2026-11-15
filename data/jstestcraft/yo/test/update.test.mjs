const assert = require('assert');
const sinon = require('sinon');
const updateModule = require('/UT/dataset/yo/lib/routes/update.js'); // Adjust based on actual export
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('updateModule', function () {
  let app;
  let promptStub;
  let updateGeneratorsStub;

  beforeEach(() => {
    // Setup a mock app object
    app = {
      adapter: {
        prompt: sinon.stub()
      },
      generators: {
        gen1: { name: 'generator1' },
        gen2: { name: 'generator2' }
      }
    };

    // Stubbing updateGenerators function
    updateGeneratorsStub = sinon.stub();
    updateModule.__set__('updateGenerators', updateGeneratorsStub); // Requires rewire or similar if updateGenerators is private

    // Mock prompt behavior
    promptStub = app.adapter.prompt;
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should prompt the user with a list of generators', async () => {
    promptStub.resolves({ generators: ['gen1'] });

    await updateModule(app); // Call the module's main function

    assert(promptStub.calledOnce, 'Prompt should be called once');
    const arg = promptStub.firstCall.args[0][0];
    assert.strictEqual(arg.name, 'generators');
    assert.strictEqual(arg.message, 'Generators to update');
    assert.strictEqual(arg.type, 'checkbox');
    assert.strictEqual(typeof arg.validate, 'function');
    assert.strictEqual(arg.choices.length, 2);
    assert.deepStrictEqual(arg.choices.map(choice => choice.name), ['generator1', 'generator2']);
    assert(arg.choices.every(choice => choice.checked), 'All choices should be checked by default');
  });

  it('should validate input correctly', async () => {
    promptStub.resolves({ generators: ['gen1'] });

    await updateModule(app);

    const arg = promptStub.firstCall.args[0][0];
    assert.strictEqual(arg.validate([]), 'Please select at least one generator to update.');
    assert.strictEqual(arg.validate(['gen1']), true);
  });

  it('should call updateGenerators with selected generators', async () => {
    promptStub.resolves({ generators: ['gen1'] });

    await updateModule(app);

    assert(updateGeneratorsStub.calledOnce, 'updateGenerators should be called once');
    assert.deepStrictEqual(updateGeneratorsStub.firstCall.args, [app, ['gen1']]);
  });

  it('should handle empty generators gracefully', async () => {
    app.generators = {};

    promptStub.resolves({ generators: [] });

    await updateModule(app);

    assert(promptStub.calledOnce, 'Prompt should still be called even if no generators');
    assert(updateGeneratorsStub.notCalled, 'updateGenerators should not be called');
  });

  it('should handle rejected prompt promise', async () => {
    promptStub.rejects(new Error('Prompt failed'));

    try {
      await updateModule(app);
      assert.fail('Expected promise to be rejected');
    } catch (err) {
      assert.strictEqual(err.message, 'Prompt failed');
    }

    assert(updateGeneratorsStub.notCalled, 'updateGenerators should not be called on prompt failure');
  });

  it('should handle null or undefined app gracefully', async () => {
    promptStub.rejects(new Error('Cannot read property \'prompt\' of undefined'));

    try {
      await updateModule(null);
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, 'Cannot read property \'prompt\' of undefined');
    }
  });

  it('should handle invalid types in generators', async () => {
    app.generators = {
      gen1: { name: 123 }, // Invalid name type
    };

    promptStub.resolves({ generators: [] });

    await updateModule(app);

    assert(promptStub.calledOnce, 'Prompt should be called with invalid generator name types');
    const arg = promptStub.firstCall.args[0][0];
    assert.strictEqual(arg.choices[0].name, 123);
  });
});