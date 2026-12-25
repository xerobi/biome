// ---------------------------------------------
// Imports
// ---------------------------------------------

import {
  ast,
  createMutation,
  defineRule,
  factory,
  registerDiagnostic,
} from '@biomejs/runtime/plugin'

// ---------------------------------------------
// Helpers
// ---------------------------------------------

const DIVIDER =
  '//  -----------------------------------------------------------------------------------------------------'

/** Depth-first search for the first or last token of a node. */
function edgeToken(element: any, edge: 'first' | 'last'): any {
  if (typeof element.childrenWithTokens !== 'function') {
    return element
  }

  const children = [...element.childrenWithTokens()]
  if (edge === 'last') {
    children.reverse()
  }

  for (const child of children) {
    const token = edgeToken(child, edge)
    if (token) {
      return token
    }
  }
}

// ---------------------------------------------
// Rule
// ---------------------------------------------

/** Requires a divider comment between the top block of imports and the code after it. */
export const useImportDivider = defineRule({
  query: ast('JS_MODULE'),

  run(root: any) {
    const list = root.children().find((child: any) => child.kind === 'JS_MODULE_ITEM_LIST')
    const items = list ? [...list.children()] : []
    const end = items.findIndex((item: any) => item.kind !== 'JS_IMPORT')

    // No imports, or nothing after them.
    if (end < 1) {
      return
    }

    const next = edgeToken(items[end], 'first')
    if (next.leadingComments().some((comment: any) => comment.text.includes('-----'))) {
      return
    }

    const lastImport = items[end - 1]
    const last = edgeToken(lastImport, 'last')
    const message = 'Add a divider comment after the imports.'

    // A trailing comment or an unusual ending is reported without a fix.
    if (last.kind !== 'JS_STRING_LITERAL' || last.trailingComments().length > 0) {
      registerDiagnostic(lastImport, 'warning', message)
      return
    }

    const mutation = createMutation(lastImport)
    mutation.replaceToken(last, factory.token(last.kind, `${last.text}\n\n${DIVIDER}`))
    registerDiagnostic(lastImport, 'warning', message, {
      mutation,
      message: 'Insert the divider.',
      kind: 'safe',
    })
  },
})
