// @toast-ui/editor의 package.json exports에 types가 빠져 있어 직접 연결한다.
declare module '@toast-ui/editor' {
  type EditorModule = typeof import('../node_modules/@toast-ui/editor/types/index');

  export type EditorOptions = import('../node_modules/@toast-ui/editor/types/index').EditorOptions;

  type Editor = import('../node_modules/@toast-ui/editor/types/index').Editor;
  const Editor: EditorModule['Editor'];
  export default Editor;
}
