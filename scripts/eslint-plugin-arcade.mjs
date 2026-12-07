const STORAGE_GLOBALS = new Set(['localStorage', 'sessionStorage']);
const STORAGE_METHODS = new Set(['getItem', 'setItem', 'removeItem', 'clear']);
const GLOBAL_HOSTS = new Set(['window', 'globalThis', 'self']);
const FUNCTION_TYPES = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);

function isInsideTryBlock(node, ancestors) {
  let child = node;
  for (let i = ancestors.length - 1; i >= 0; i--) {
    const parent = ancestors[i];
    if (parent.type === 'TryStatement' && parent.block === child) return true;
    if (FUNCTION_TYPES.has(parent.type)) return false;
    child = parent;
  }
  return false;
}

function isStorageReference(node, parent) {
  if (!STORAGE_GLOBALS.has(node.name)) return false;
  if (!parent) return true;
  if (parent.type === 'MemberExpression' && parent.property === node && !parent.computed) {
    return parent.object.type === 'Identifier' && GLOBAL_HOSTS.has(parent.object.name);
  }
  if (parent.type === 'Property' && parent.key === node && !parent.computed) return false;
  if (parent.type === 'VariableDeclarator' && parent.id === node) return false;
  if (FUNCTION_TYPES.has(parent.type) && parent.params.includes(node)) return false;
  if (parent.type === 'AssignmentPattern' && parent.left === node) return false;
  return true;
}

function unwrapChain(node) {
  return node?.type === 'ChainExpression' ? node.expression : node;
}

function isGlobalEventTarget(node) {
  if (!node) return true;
  return node.type === 'Identifier' && (node.name === 'window' || node.name === 'document' || node.name === 'globalThis' || node.name === 'self');
}

function walkAst(node, visit) {
  if (!node || typeof node !== 'object') return;
  visit(node);
  for (const [key, value] of Object.entries(node)) {
    if (key === 'parent' || key === 'range' || key === 'loc') continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item && typeof item.type === 'string') walkAst(item, visit);
      }
    } else if (value && typeof value.type === 'string') {
      walkAst(value, visit);
    }
  }
}

function analyzeKeydownHandler(fnNode) {
  const seen = { altKey: false, ctrlKey: false, metaKey: false, handlesKeys: false };
  walkAst(fnNode.body, (n) => {
    if (n.type === 'MemberExpression' && !n.computed && n.property.type === 'Identifier') {
      const prop = n.property.name;
      if (prop === 'altKey') seen.altKey = true;
      else if (prop === 'ctrlKey') seen.ctrlKey = true;
      else if (prop === 'metaKey') seen.metaKey = true;
      else if (prop === 'key' || prop === 'code' || prop === 'keyCode' || prop === 'which' || prop === 'preventDefault') {
        seen.handlesKeys = true;
      }
    }
  });
  return seen;
}

export const arcadePlugin = {
  rules: {
    'safe-storage': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Require localStorage/sessionStorage access and storage API calls to run inside try/catch',
        },
        schema: [],
      },
      create(context) {
        return {
          Identifier(node) {
            const ancestors = context.sourceCode.getAncestors(node);
            const parent = ancestors[ancestors.length - 1];
            if (!isStorageReference(node, parent)) return;
            if (isInsideTryBlock(node, ancestors)) return;
            context.report({
              node,
              message:
                'Wrap storage access in try { ... } catch {} (never evaluate localStorage in a default parameter or top-level statement); private mode and full quota throw SecurityError/QuotaExceededError.',
            });
          },
          CallExpression(node) {
            const callee = unwrapChain(node.callee);
            if (callee?.type !== 'MemberExpression' || callee.computed || callee.property.type !== 'Identifier') return;
            if (!STORAGE_METHODS.has(callee.property.name)) return;
            const target = callee.object;
            if (target.type !== 'Identifier') return;
            if (STORAGE_GLOBALS.has(target.name)) return;
            if (!/storage|store/i.test(target.name)) return;
            const ancestors = context.sourceCode.getAncestors(node);
            if (isInsideTryBlock(node, ancestors)) return;
            context.report({
              node,
              message:
                `Wrap ${target.name}.${callee.property.name}() in try { ... } catch {}; private mode and full quota throw QuotaExceededError/SecurityError and can freeze the game loop.`,
            });
          },
        };
      },
    },
    'keydown-guard-modifiers': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Require global keydown shortcut listeners to ignore Alt/Ctrl/Meta combinations',
        },
        schema: [],
      },
      create(context) {
        const namedFunctions = new Map();
        const pendingChecks = [];

        function checkListener(callNode, handlerNode) {
          let fnNode = null;
          if (handlerNode?.type === 'FunctionExpression' || handlerNode?.type === 'ArrowFunctionExpression') {
            fnNode = handlerNode;
          } else if (handlerNode?.type === 'Identifier') {
            fnNode = namedFunctions.get(handlerNode.name) || null;
          }
          if (!fnNode) return;
          const result = analyzeKeydownHandler(fnNode);
          if (!result.handlesKeys) return;
          const missing = ['altKey', 'ctrlKey', 'metaKey'].filter((key) => !result[key]);
          if (missing.length) {
            context.report({
              node: callNode,
              message: `Guard global keydown listener with "if (event.altKey || event.ctrlKey || event.metaKey) return;" (missing: ${missing.join(', ')}) so browser shortcuts like Cmd+R and Cmd+M keep working.`,
            });
          }
        }

        return {
          FunctionDeclaration(node) {
            if (node.id?.name) namedFunctions.set(node.id.name, node);
          },
          VariableDeclarator(node) {
            if (
              node.id.type === 'Identifier' &&
              (node.init?.type === 'FunctionExpression' || node.init?.type === 'ArrowFunctionExpression')
            ) {
              namedFunctions.set(node.id.name, node.init);
            }
          },
          CallExpression(node) {
            const callee = node.callee;
            const isAddListener =
              (callee.type === 'Identifier' && callee.name === 'addEventListener') ||
              (callee.type === 'MemberExpression' &&
                !callee.computed &&
                callee.property.type === 'Identifier' &&
                callee.property.name === 'addEventListener' &&
                isGlobalEventTarget(callee.object));
            if (!isAddListener) return;
            const [eventArg, handlerArg] = node.arguments;
            if (eventArg?.type !== 'Literal' || eventArg.value !== 'keydown') return;
            pendingChecks.push([node, handlerArg]);
          },
          'Program:exit'() {
            for (const [callNode, handlerArg] of pendingChecks) {
              checkListener(callNode, handlerArg);
            }
          },
        };
      },
    },
  },
};
