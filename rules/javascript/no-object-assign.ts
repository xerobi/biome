import {
  ast,
  defineRule,
  registerDiagnostic,
} from "@biomejs/runtime/plugin";

/**
 * Prefer object spread over Object.assign() when creating a new object.
 *
 * This is a deliberately syntax-level rule. It does not attempt to flag
 * Object.assign() when the first argument is an existing mutation target.
 */
export const noObjectAssign = defineRule({
  query: ast("JS_CALL_EXPRESSION"),

  run(node) {
    const callee = node.callee;

    if (callee?.text === "Object.assign") {
      registerDiagnostic(
        callee,
        "warning",
        "Prefer object spread instead of Object.assign() when creating a new object.",
      );
    }
  },
});
