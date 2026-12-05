const assert = require('assert');
const { ESLint } = require('eslint');
const path = require('path');

describe('ESLint.prototype.getRulesMetaForResults', () => {
  let eslint;

  beforeEach(() => {
    eslint = new ESLint({
      useEslintrc: false,
      overrideConfig: {
        rules: {
          'no-console': 'error',
          'semi': ['error', 'always'],
          'no-unused-vars': 'warn'
        }
      }
    });
  });

  it('should return empty object when results array is empty', async () => {
    const result = eslint.getRulesMetaForResults([]);
    assert.deepStrictEqual(result, {});
  });

  it('should return rules meta for results with valid file path', async () => {
    const testFile = path.join(__dirname, 'test-file.js');
    const results = await eslint.lintText('console.log("test");', { filePath: testFile });
    const rulesMeta = eslint.getRulesMetaForResults(results);

    assert.ok(typeof rulesMeta === 'object');
    assert.ok(rulesMeta['no-console']);
    assert.ok(rulesMeta['semi']);
  });

  it('should return rules meta for results with "<text>" file path', async () => {
    const results = await eslint.lintText('var x;', { filePath: '<text>' });
    const rulesMeta = eslint.getRulesMetaForResults(results);

    assert.ok(typeof rulesMeta === 'object');
    assert.ok(rulesMeta['no-unused-vars']);
  });

  it('should handle suppressed messages', async () => {
    const testFile = path.join(__dirname, 'test-file.js');
    const results = await eslint.lintText('console.log("test");', { filePath: testFile });
    
    // Add a suppressed message manually since we can't easily generate one via API
    results[0].suppressedMessages = [{ ruleId: 'semi', message: 'test', suppressions: [] }];
    
    const rulesMeta = eslint.getRulesMetaForResults(results);
    assert.ok(rulesMeta['semi']);
  });

  it('should ignore messages without ruleId', async () => {
    const testFile = path.join(__dirname, 'test-file.js');
    const results = await eslint.lintText('console.log("test");', { filePath: testFile });
    
    // Add a message without ruleId
    results[0].messages.push({ message: 'test message' });
    
    const rulesMeta = eslint.getRulesMetaForResults(results);
    assert.ok(!('undefined' in rulesMeta));
  });

  it('should throw error for extraneous results', async () => {
    assert.throws(() => {
      eslint.getRulesMetaForResults([{ 
        filePath: '/nonexistent/file.js',
        messages: [{ ruleId: 'some-rule' }]
      }]);
    }, /Results were not returned from the same ESLint instance/);
  });
});
