"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtractTestsFromJavaScriptJestASTService = void 0;
const models_1 = require("../../domain/models");
class ExtractTestsFromJavaScriptJestASTService {
    findAllMethodInvocations;
    getLiteralValue;
    getAllStatements;
    testMethods = ['it', 'test', 'it.only', 'test.only', 'it.skip', 'test.skip', 'xit', 'xtest'];
    describeMethods = ['describe', 'describe.skip', 'xdescribe'];
    assertMethods = ['expect'];
    printMethods = ['console.log', 'console.error', 'console.warn', 'console.info', 'console.debug', 'print'];
    sleepMethods = ['setTimeout', 'setInterval'];
    loopMethods = ['forEach'];
    disableAnnotations = ['test.skip', 'it.skip', 'xtest', 'xit', 'describe.skip', 'xdescribe'];
    constructor(findAllMethodInvocations, getLiteralValue, getAllStatements) {
        this.findAllMethodInvocations = findAllMethodInvocations;
        this.getLiteralValue = getLiteralValue;
        this.getAllStatements = getAllStatements;
    }
    execute(ast) {
        const testSuitesMap = new Map([
            ['File Level Test Suite', {
                    isExclusive: false,
                    isIgnored: false,
                    name: 'File Level Test Suite',
                    tests: [],
                }],
        ]);
        const methodInvocations = this.findAllMethodInvocations.execute(ast);
        const describeInvocations = methodInvocations.filter(invocation => this.describeMethods.includes(invocation.identifier));
        describeInvocations.forEach(describeInvocation => {
            const suiteName = describeInvocation.parameterNodes?.[0] ? this.getLiteralValue.execute(describeInvocation.parameterNodes?.[0]) : '';
            const suiteFunction = describeInvocation.parameterNodes?.[1];
            if (suiteName && suiteFunction) {
                testSuitesMap.set(suiteName, {
                    isExclusive: false,
                    isIgnored: this.disableAnnotations.includes(describeInvocation.identifier),
                    name: suiteName,
                    tests: [],
                });
            }
        });
        const testInvocations = methodInvocations.filter(invocation => this.testMethods.includes(invocation.identifier));
        testInvocations.forEach(testInvocation => {
            const testName = testInvocation.parameterNodes?.[0] ? this.getLiteralValue.execute(testInvocation.parameterNodes?.[0]) : '';
            const testFunction = testInvocation.parameterNodes?.[1];
            const asserts = testFunction ? this.extractAsserts(testFunction) : [];
            const test = {
                asserts,
                endLine: testInvocation.node.span[2],
                events: testFunction ? this.extractEvents(testFunction) : [],
                isExclusive: false,
                isIgnored: this.disableAnnotations.includes(testInvocation.identifier),
                name: testName,
                startLine: testInvocation.node.span[0],
                startColumn: testInvocation.node.span[1],
                endColumn: testInvocation.node.span[3],
                statements: testFunction ? this.extractStatements(testFunction) : [],
            };
            const parentDescribe = this.findParentDescribe(testInvocation, describeInvocations);
            if (parentDescribe) {
                const parentSuiteName = parentDescribe.parameterNodes?.[0] ? this.getLiteralValue.execute(parentDescribe.parameterNodes[0]) : '';
                if (parentSuiteName && testSuitesMap.has(parentSuiteName)) {
                    testSuitesMap.get(parentSuiteName)?.tests.push(test);
                }
                else {
                    testSuitesMap.get('File Level Test Suite')?.tests.push(test);
                }
            }
            else {
                testSuitesMap.get('File Level Test Suite')?.tests.push(test);
            }
        });
        return Array.from(testSuitesMap.values()).filter(({ tests }) => tests.length > 0);
    }
    extractAsserts(node) {
        const methodInvocations = this.findAllMethodInvocations.execute(node);
        return methodInvocations
            .filter(invocation => this.assertMethods.includes(invocation.identifier))
            .map(assertInvocation => {
            if (!assertInvocation.parameterNodes?.length || !assertInvocation.chained?.identifier)
                return null;
            const literalActual = this.getLiteralValue.execute(assertInvocation.parameterNodes[0]);
            const matcher = assertInvocation.chained.identifier;
            const literalExpected = assertInvocation.chained.parameterNodes && assertInvocation.chained.parameterNodes.length > 0
                ? this.getLiteralValue.execute(assertInvocation.chained.parameterNodes[0])
                : undefined;
            return {
                literalActual,
                literalExpected,
                matcher,
                endLine: assertInvocation.node.span[2],
                startLine: assertInvocation.node.span[0],
                startColumn: assertInvocation.node.span[1],
                endColumn: assertInvocation.node.span[3],
            };
        })
            .filter((assert) => assert !== null);
    }
    extractEvents(node) {
        const methodInvocations = this.findAllMethodInvocations.execute(node);
        const events = [];
        methodInvocations.forEach(invocation => {
            if (this.printMethods.includes(invocation.identifier)) {
                events.push({
                    name: invocation.identifier,
                    type: models_1.TestEventTypeModel.print,
                    endLine: invocation.node.span[2],
                    startLine: invocation.node.span[0],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
            else if (this.sleepMethods.includes(invocation.identifier)) {
                events.push({
                    name: invocation.identifier,
                    type: models_1.TestEventTypeModel.sleep,
                    endLine: invocation.node.span[2],
                    startLine: invocation.node.span[0],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
            else if (this.assertMethods.includes(invocation.identifier)) {
                events.push({
                    name: invocation.identifier,
                    type: models_1.TestEventTypeModel.assert,
                    endLine: invocation.node.span[2],
                    startLine: invocation.node.span[0],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
            else {
                events.push({
                    name: invocation.identifier,
                    type: models_1.TestEventTypeModel.unknown,
                    endLine: invocation.node.span[2],
                    startLine: invocation.node.span[0],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
        });
        return events;
    }
    extractStatements(node) {
        const statements = [];
        const methodInvocations = this.findAllMethodInvocations.execute(node);
        const standardStatements = this.getAllStatements.execute(node);
        statements.push(...standardStatements);
        methodInvocations.forEach(invocation => {
            const isLoopMethod = this.loopMethods.some(loopMethod => invocation.identifier.includes(loopMethod));
            if (isLoopMethod) {
                statements.push({
                    type: models_1.TestStatementTypeModel.loop,
                    startLine: invocation.node.span[0],
                    endLine: invocation.node.span[2],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
        });
        return statements.sort((a, b) => a.startLine - b.startLine);
    }
    findParentDescribe(testInvocation, describeInvocations) {
        const testStartLine = testInvocation.node.span[0];
        const testEndLine = testInvocation.node.span[2];
        let parentDescribe = null;
        let closestDistance = Infinity;
        for (const describeInvocation of describeInvocations) {
            const describeStartLine = describeInvocation.node.span[0];
            const describeEndLine = describeInvocation.node.span[2];
            if (describeStartLine < testStartLine && describeEndLine > testEndLine) {
                const distance = testStartLine - describeStartLine;
                if (distance < closestDistance) {
                    closestDistance = distance;
                    parentDescribe = describeInvocation;
                }
            }
        }
        return parentDescribe;
    }
}
exports.ExtractTestsFromJavaScriptJestASTService = ExtractTestsFromJavaScriptJestASTService;
//# sourceMappingURL=extract-tests-from-javascript-jest-ast.js.map