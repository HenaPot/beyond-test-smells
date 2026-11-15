const assert = require('assert');
const sinon = require('sinon');
const path = require('path');

// Import the function to be tested
const { isSpaceBetween } = require(path.resolve('/UT/dataset/eslint/lib/languages/js/source-code/source-code.js'));

// Mock function for nodesOrTokensOverlap
function mockNodesOrTokensOverlap(first, second, returnValue) {
    const originalFunction = global.nodesOrTokensOverlap;
    global.nodesOrTokensOverlap = sinon.stub().callsFake((a, b) => {
        if (a === first && b === second) {
            return returnValue;
        }
        return originalFunction(a, b);
    });
}

describe('isSpaceBetween', function () {
    let sourceCodeMock;

    beforeEach(function () {
        sourceCodeMock = {
            getLastToken: sinon.stub(),
            getFirstToken: sinon.stub(),
            getTokenAfter: sinon.stub()
        };
    });

    afterEach(function () {
        sinon.restore();
    });

    it('should return false if nodes or tokens overlap', function () {
        // Arrange
        const first = { range: [0, 1] };
        const second = { range: [0, 1] };
        
        mockNodesOrTokensOverlap(first, second, true);

        // Act
        const result = isSpaceBetween(sourceCodeMock, first, second, false);

        // Assert
        assert.strictEqual(result, false);
    });

    it('should return true if there is a space between non-overlapping nodes', function () {
        // Arrange
        const first = { range: [0, 1] };
        const second = { range: [3, 4] };
        const firstToken = { range: [0, 1] };
        const finalToken = { range: [3, 4] };
        const whitespaceToken = { range: [1, 3] };

        mockNodesOrTokensOverlap(first, second, false);

        sourceCodeMock.getLastToken.withArgs(first).returns(firstToken);
        sourceCodeMock.getFirstToken.withArgs(second).returns(finalToken);
        sourceCodeMock.getTokenAfter.withArgs(firstToken, { includeComments: true }).returns(whitespaceToken);
        sourceCodeMock.getTokenAfter.withArgs(whitespaceToken, { includeComments: true }).returns(finalToken);

        // Act
        const result = isSpaceBetween(sourceCodeMock, first, second, false);

        // Assert
        assert.strictEqual(result, true);
    });
    
    it('should return true for spaces in JSXText when checkInsideOfJSXText is true', function () {
        // Arrange
        const first = { range: [0, 1] };
        const second = { range: [5, 6] };
        const jsxTextToken = { range: [1, 5], type: 'JSXText', value: '  ' };
        const finalToken = { range: [5, 6] };

        mockNodesOrTokensOverlap(first, second, false);

        sourceCodeMock.getLastToken.withArgs(first).returns(first);
        sourceCodeMock.getFirstToken.withArgs(second).returns(finalToken);
        sourceCodeMock.getTokenAfter.withArgs(first, { includeComments: true }).returns(jsxTextToken);
        sourceCodeMock.getTokenAfter.withArgs(jsxTextToken, { includeComments: true }).returns(finalToken);

        // Act
        const result = isSpaceBetween(sourceCodeMock, first, second, true);

        // Assert
        assert.strictEqual(result, true);
    });

    it('should return false for non-spaced tokens', function () {
        // Arrange
        const first = { range: [0, 1] };
        const second = { range: [2, 3] };
        const firstToken = { range: [0, 1] };
        const finalToken = { range: [2, 3] };

        mockNodesOrTokensOverlap(first, second, false);

        sourceCodeMock.getLastToken.withArgs(first).returns(firstToken);
        sourceCodeMock.getFirstToken.withArgs(second).returns(finalToken);
        sourceCodeMock.getTokenAfter.withArgs(firstToken, { includeComments: true }).returns(finalToken);

        // Act
        const result = isSpaceBetween(sourceCodeMock, first, second, false);

        // Assert
        assert.strictEqual(result, false);
    });

    it('should handle when firstToken is the same as startingNodeOrToken', function () {
        // Arrange
        const first = { range: [0, 1] };
        const second = { range: [2, 3] };

        mockNodesOrTokensOverlap(first, second, false);

        sourceCodeMock.getLastToken.withArgs(first).returns(null);
        sourceCodeMock.getFirstToken.withArgs(second).returns(second);

        // Act
        const result = isSpaceBetween(sourceCodeMock, first, second, false);

        // Assert
        assert.strictEqual(result, false);
    });

    it('should handle when finalToken is the same as endingNodeOrToken', function () {
        // Arrange
        const first = { range: [0, 1] };
        const second = { range: [3, 4] };
        const firstToken = { range: [0, 1] };
        const finalToken = { range: [3, 4] };

        mockNodesOrTokensOverlap(first, second, false);

        sourceCodeMock.getLastToken.withArgs(first).returns(firstToken);
        sourceCodeMock.getFirstToken.withArgs(second).returns(null);

        // Act
        const result = isSpaceBetween(sourceCodeMock, first, second, false);

        // Assert
        assert.strictEqual(result, false);
    });

    it('should handle when nextToken is undefined', function () {
        // Arrange
        const first = { range: [0, 1] };
        const second = { range: [2, 3] };
        const firstToken = { range: [0, 1] };
        const finalToken = { range: [2, 3] };

        mockNodesOrTokensOverlap(first, second, false);

        sourceCodeMock.getLastToken.withArgs(first).returns(firstToken);
        sourceCodeMock.getFirstToken.withArgs(second).returns(finalToken);
        sourceCodeMock.getTokenAfter.withArgs(firstToken, { includeComments: true }).returns(undefined);

        // Act
        const result = isSpaceBetween(sourceCodeMock, first, second, false);

        // Assert
        assert.strictEqual(result, false);
    });
});