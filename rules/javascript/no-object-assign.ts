// ---------------------------------------------
// Imports
// ---------------------------------------------

import { ast, defineRule, registerDiagnostic } from '@biomejs/runtime/plugin'

// ---------------------------------------------
// Rule
// ---------------------------------------------

/**
 * Prefers object spread over `Object.assign()` when it creates a new object.
 *
 * Syntax-level only: it reports calls whose first argument is an object literal,
 * so intentional mutation such as `Object.assign(target, patch)` is allowed.
 */
export const noObjectAssign = defineRule({
  query: ast('JS_CALL_EXPRESSION'),

  run(node) {
    if (node.callee?.text !== 'Object.assign') {
      return
    }

    if (!/^Object\.assign\s*\(\s*\{/.test(node.text)) {
      return
    }

    registerDiagnostic(
      node.callee,
      'warning',
      'Prefer object spread instead of Object.assign() when creating a new object.',
    )
  },
})
