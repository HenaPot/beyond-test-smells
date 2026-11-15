const assert = require('assert');
const { getSwitchCaseColonToken } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils');
const sinon = require('sinon');

describe('getSwitchCaseColonToken', function() {
    let mockSourceCode;

    beforeEach(function() {
        mockSourceCode = {
            getTokenAfter: sinon.stub(),
            getFirstToken: sinon.stub()
        };
    });

    it('should return the token after node.test when node.test exists', function() {
        const mockNode = { test: true };
        const mockToken = { type: 'Punctuator', value: ':' };
        
        mockSourceCode.getTokenAfter.withArgs(mockNode.test, isColonToken).returns(mockToken);
        
        const result = getSwitchCaseColonToken(mockNode, mockSourceCode);
        
        assert.strictEqual(result, mockToken);
    });

    it('should return the first token of the node when node.test does not exist', function() {
        const mockNode = {};
        const mockToken = { type: 'Identifier', value: 'test' };

        mockSourceCode.getFirstToken.withArgs(mockNode, 1).returns(mockToken);

        const result = getSwitchCaseColonToken(mockNode, mockSourceCode);

        assert.strictEqual(result, mockToken);
    });

    it('should handle cases where node.test is null', function() {
        const mockNode = { test: null };
        const mockToken = { type: 'Identifier', value: 'fallback' };

        mockSourceCode.getFirstToken.withArgs(mockNode, 1).returns(mockToken);

        const result = getSwitchCaseColonToken(mockNode, mockSourceCode);

        assert.strictEqual(result, mockToken);
    });

    it('should throw an error if sourceCode is not provided', function() {
        const mockNode = { test: true };

        assert.throws(() => {
            getSwitchCaseColonToken(mockNode, null);
        }, /Cannot read properties of null/);
    });

    it('should handle empty node object gracefully', function() {
        const mockNode = {};
        const mockToken = { type: 'Identifier', value: 'default' };

        mockSourceCode.getFirstToken.withArgs(mockNode, 1).returns(mockToken);

        const result = getSwitchCaseColonToken(mockNode, mockSourceCode);

        assert.strictEqual(result, mockToken);
    });

    function isColonToken(token) {
        return token.type === 'Punctuator' && token.value === ':';
    }
});