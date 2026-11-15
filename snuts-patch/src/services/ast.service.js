import traverse from "@babel/traverse";
import * as t from "@babel/types";
import parser from "@babel/parser";
import fs from "node:fs";

const defaultPlugins = [
  "classProperties",
  "dynamicImport",
  "decorators",
  "jsx",
  "partialApplication",
  "exportDefaultFrom",
  ["pipelineOperator", { proposal: "minimal" }],
  "@babel/plugin-proposal-do-expressions",
  "@babel/plugin-proposal-destructuring-private",
  "@babel/plugin-syntax-import-assertions",
  "importAttributes",
];

const configsTypescript = {
  sourceType: "module",
  plugins: ["typescript", ...defaultPlugins],
  errorRecovery: true,
};

const configsFlow = {
  sourceType: "module",
  plugins: ["flow", ...defaultPlugins],
  errorRecovery: true,
};

const jestSuiteAliases = ["describe"];
const jestTestAliases = ["it", "test"];

// ---- Patch (pilot step 4d): framework support for Node assert, tape and chai. ----
// Jest forms are still recognised by the original code; these are added. Plain functions, not methods:
// SNUTS passes isAssert around without its object (e.g. body.some(astService.isAssert)), so `this` is unset.
const isRequireTape = (callee) =>
  t.isCallExpression(callee) &&
  t.isIdentifier(callee.callee, { name: "require" }) &&
  t.isStringLiteral(callee.arguments[0], { value: "tape" });

const isTapeSubtest = (callee) =>
  t.isMemberExpression(callee) &&
  t.isIdentifier(callee.object) &&
  !["it", "test", "describe"].includes(callee.object.name) &&
  t.isIdentifier(callee.property, { name: "test" });

// The names in a call/member chain, root first: expect(x).to.equal(y) -> ["expect", "to", "equal"].
const chainNames = (node) => {
  if (t.isCallExpression(node)) return chainNames(node.callee);
  if (t.isMemberExpression(node) && t.isIdentifier(node.property)) {
    return [...chainNames(node.object), node.property.name];
  }
  return t.isIdentifier(node) ? [node.name] : ["?"];
};

const tapeAsserts = [
  "equal", "equals", "isEqual", "is", "strictEqual", "strictEquals", "notEqual", "notEquals",
  "isNot", "not", "deepEqual", "deepEquals", "same", "isEquivalent", "notDeepEqual", "notSame",
  "looseEqual", "notLooseEqual", "ok", "true", "notOk", "false", "notok", "throws", "doesNotThrow",
  "error", "ifError", "ifErr", "pass", "fail", "match", "doesNotMatch",
];

const isFrameworkAssert = (node) => {
  if (!t.isExpressionStatement(node)) return false;
  let expression = node.expression;
  if (t.isAwaitExpression(expression)) expression = expression.argument;
  if (!t.isCallExpression(expression) && !t.isMemberExpression(expression)) return false;
  const names = chainNames(expression);
  if (names[0] === "assert" && t.isCallExpression(expression)) return true; // assert(x), assert.equal(...)
  if (names.length === 2 && t.isCallExpression(expression) && tapeAsserts.includes(names[1])) return true; // t.equal(...)
  if (names[0] === "expect" && names.slice(1).includes("to")) return true; // chai expect(x).to...
  const should = names.indexOf("should");
  return should >= 1 && names.length > should + 1; // chai x.should...
};
// ---- end of patch ----

class AstService {
  traverseDefault =
    typeof traverse === "function" ? traverse : traverse.default;

  getTestInfo(ast) {
    let itCount = 0;
    let describeCount = 0;

    this.traverseDefault(ast, {
      CallExpression: ({ node }) => {
        if (node.callee.name === "describe") {
          describeCount++;
        }
        if (this.isTestCase(node)) { // patch: was && /it|test/.test(callee name), which tape(...) fails
          itCount++;
        }
      },
    });

    return {
      itCount,
      describeCount,
    };
  }

  getDescribeCount(ast) {
    let describeCount = 0;
    this.traverseDefault(ast, {
      CallExpression: ({ node }) => {
        if (node.callee.name === "describe") {
          describeCount++;
        }
      },
    });
    return describeCount;
  }

  getItCount(ast) {
    let itCount = 0;
    this.traverseDefault(ast, {
      CallExpression: ({ node }) => {
        if (this.isTestCase(node)) { // patch: see getTestInfo
          itCount++;
        }
      },
    });
    return itCount;
  }

  getTestNodeAst(code) {
    const ast = this.parseCodeToAst(code);
    let testNode;
    this.traverseDefault(ast, {
      CallExpression(path) {
        if (jestSuiteAliases.includes(path.node.callee.name)) {
          path.traverse({
            CallExpression(describePath) {
              if (jestTestAliases.includes(describePath.node.callee.name)) {
                testNode = describePath;
              }
            },
          });
          // eslint-disable-next-line
        } else if (jestSuiteAliases.includes(path.node.callee.name)) {
          testNode = path;
        }
      },
    });
    return testNode;
  }
  parseCodeToAst(code) {
    try {
      return parser.parse(code, configsFlow);
    } catch (error) {
      console.error(error);
      return parser.parse(code, configsTypescript);
    }
  }
  parseFileToAst(file) {
    const code = fs.promises.readFile(file, "utf8");
    return code.then((content) => this.parseCodeToAst(content));
  }

  isSetupMethod(node) {
    const setupMethods = ["beforeEach", "beforeAll", "afterEach", "afterAll", "before", "after"]; // patch: + Mocha's before/after
    return (
      t.isIdentifier(node.callee) &&
      setupMethods.includes(node.callee.name) &&
      this.isFunction(node.arguments[0])
    );
  }

  isFunction(node) {
    return t.isArrowFunctionExpression(node) || t.isFunctionExpression(node);
  }

  isTestCase(node) {
    const testCaseCallee = ["it", "test", "tape"]; // patch: + tape
    return (
      ((t.isIdentifier(node.callee) && testCaseCallee.includes(node.callee.name)) ||
        isRequireTape(node.callee) || // patch: require('tape')(name, fn)
        isTapeSubtest(node.callee)) && // patch: t.test(name, fn)
      t.isStringLiteral(node.arguments[0]) &&
      this.isFunction(node.arguments[1])
    );
  }

  isAssert(node) {
    const assertMethods = ["expect", "assert"];
    try {
      return (
        t.isExpressionStatement(node) &&
        t.isCallExpression(node?.expression) &&
        t.isMemberExpression(node?.expression.callee) &&
        assertMethods.includes(
          node?.expression.callee.name ||
            node?.expression?.callee?.object?.callee?.name
        )
      ) || isFrameworkAssert(node); // patch
    } catch (error) {
      console.error(error);
      let { end, start } = node.loc;
      console.table(start.line, end.line);
      throw error;
    }
  }
  hasAssertion(ast) {
    let isValid = false;
    const checkIsAssert = this.isAssert;
    traverse(ast, {
      ExpressionStatement(path) {
        if (checkIsAssert(path.node)) {
          isValid = true;
        }
      },
    });
    return isValid;
  }

  hasManyComments(node, maxComments) {
    let commentCount = 0;
    // Traverse the function node to count comments
    t.traverse(node, {
      enter(path) {
        if (path.isComment()) {
          commentCount++;
          // Stop traversing if the number of comments exceeds the maximum
          if (commentCount > maxComments) {
            path.stop();
          }
        }
      },
    });

    return commentCount > maxComments;
  }
}

const astService = new AstService();

export default astService;
