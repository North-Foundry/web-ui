/**
 * A field for code, built on CodeMirror 6. The application brings the language, the completions and
 * the problems to underline. The CodeMirror packages are optional peer dependencies, so this
 * component is only at its own path and the package's main entry leaves it out.
 *
 * @packageDocumentation
 */

export { default as CodeEditor } from './CodeEditor.vue';
export { type CodeEditorCursor } from './CodeEditor';
