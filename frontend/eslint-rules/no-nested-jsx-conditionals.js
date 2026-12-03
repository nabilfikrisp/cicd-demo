export default {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow ternaries nested inside another decision in JSX",
    },
    schema: [],
    messages: {
      nestedConditional:
        "Compute this conditional in a named variable or function before using it in JSX.",
    },
  },
  create(context) {
    return {
      ConditionalExpression(node) {
        let hasOuterDecision = false;

        for (let parent = node.parent; parent; parent = parent.parent) {
          if (
            parent.type === "JSXExpressionContainer" ||
            parent.type === "JSXSpreadAttribute"
          ) {
            if (hasOuterDecision) {
              context.report({ node, messageId: "nestedConditional" });
            }
            return;
          }

          if (
            parent.type === "ArrowFunctionExpression" ||
            parent.type === "FunctionExpression" ||
            parent.type === "FunctionDeclaration"
          ) {
            return;
          }

          if (
            parent.type === "ConditionalExpression" ||
            parent.type === "LogicalExpression"
          ) {
            hasOuterDecision = true;
          }
        }
      },
    };
  },
};
