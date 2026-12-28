import React, { useEffect, useEffectEvent, useRef } from 'react';
import Editor, { type EditorOptions } from '@toast-ui/editor';
import '@toast-ui/editor/dist/toastui-editor.css';
import styled from '@emotion/styled';

export interface Props extends Omit<EditorOptions, 'el' | 'events'> {
  onChange(value: string): void;
}

// 툴바가 크기 계산을 200ms까지 미뤄 두는데, 그 전에 destroy하면 제거된 DOM을 건드려 에러가 난다.
const DESTROY_DELAY = 500;

// @toast-ui/react-editor가 React 17까지만 지원해서 에디터 본체를 직접 감싼다.
// 옵션은 처음 마운트될 때만 반영된다.
const WrappedEditor = ({ onChange, ...options }: Props) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const handleChange = useEffectEvent(onChange);
  const createEditor = useEffectEvent((el: HTMLElement) => {
    const editor: Editor = new Editor({
      ...options,
      el,
      events: { change: () => handleChange(editor.getMarkdown()) },
    });
    return editor;
  });

  useEffect(() => {
    if (!rootRef.current) return undefined;

    const editor = createEditor(rootRef.current);
    return () => {
      setTimeout(() => editor.destroy(), DESTROY_DELAY);
    };
  }, []);

  return (
    <Root>
      <div ref={rootRef} />
    </Root>
  );
};

const Root = styled.div({
  '&&& *': {
    fontFamily: 'inherit',
  },

  '&&& .ProseMirror': {
    fontSize: '1.125rem',
    paddingLeft: 0,
    paddingRight: 0,
  },

  '.toastui-editor-md-heading1': {
    fontSize: '2.5rem',
  },

  '.toastui-editor-md-heading2': {
    fontSize: '2rem',
  },

  '.toastui-editor-md-heading3': {
    fontSize: '1.5rem',
  },

  '.toastui-editor-md-heading4': {
    fontSize: '1.125rem;',
  },

  '&&& .toastui-editor-md-tab-container': {
    display: 'none !important',
  },

  '.toastui-editor-defaultUI': {
    border: 0,
  },

  '.toastui-editor-defaultUI-toolbar': {
    padding: 0,
    border: 0,
    background: 'transparent',
    button: {
      border: '1.5px solid white',
      backgroundPositionY: '4px',
      ':not(:disabled):hover': {
        border: '1.5px solid white',
      },
    },
  },
});

export default WrappedEditor;
