'use strict';

const REALM_BOUND =
  /^(HTML|SVG|MathML)[A-Za-z0-9]*Element$|^(Element|Document|Window|Node|Event|DocumentFragment|Text|Comment)$/;

module.exports = {
  meta: { name: 'iframe-safety' },
  rules: {
    'no-cross-realm-instanceof': {
      create: (context) => ({
        BinaryExpression(node) {
          const { right } = node;
          if (node.operator !== 'instanceof' || right.type !== 'Identifier' || !REALM_BOUND.test(right.name)) {
            return;
          }

          context.report({
            node: right,
            message: `Use ownerDocument.defaultView.${right.name} or isInstanceOf(x, globalObject.${right.name}).`,
          });
        },
      }),
    },
  },
};
