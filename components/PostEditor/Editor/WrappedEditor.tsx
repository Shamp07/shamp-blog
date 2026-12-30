import React, { useRef } from 'react';
import styled from '@emotion/styled';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMinus } from '@fortawesome/free-solid-svg-icons';
import {
  MdEditor,
  NormalToolbar,
  type EditorProps,
  type ExposeParam,
  type UploadImgEvent,
} from 'md-editor-rt';

import dsPalette from '@constants/ds-palette';
import { LANGUAGE } from './setup';

// 숫자는 defToolbars의 순서를 가리킨다.
const HORIZONTAL_RULE = 0;

const TOOLBARS: EditorProps['toolbars'] = [
  'title',
  'bold',
  'italic',
  'strikeThrough',
  '-',
  HORIZONTAL_RULE,
  'quote',
  '-',
  'unorderedList',
  'orderedList',
  'task',
  '-',
  'table',
  'image',
  'link',
  '-',
  'codeRow',
  'code',
  '-',
  'revoke',
  'next',
];

interface Props extends Pick<EditorProps, 'value' | 'placeholder' | 'style' | 'onChange'> {
  onUploadImg: UploadImgEvent;
}

const WrappedEditor = ({ onUploadImg, ...props }: Props) => {
  const editorRef = useRef<ExposeParam>(null);

  // 붙여넣기와 달리 끌어다 놓은 이미지는 에디터가 처리하지 않아 직접 올린다.
  const onDrop = (event: DragEvent) => {
    const images = Array.from(event.dataTransfer?.files ?? []).filter(({ type }) =>
      type.startsWith('image/'),
    );
    const view = editorRef.current?.getEditorView();
    if (!images.length || !view) return;

    event.preventDefault();
    const anchor = view.posAtCoords({ x: event.clientX, y: event.clientY }, false);
    view.dispatch({ selection: { anchor } });
    view.focus();

    onUploadImg(images, (uploaded) => {
      const markdown = uploaded
        .map((image) =>
          typeof image === 'string' ? `![](${image})\n` : `![${image.alt}](${image.url})\n`,
        )
        .join('');
      view.dispatch(view.state.replaceSelection(markdown));
    });
  };

  const insertHorizontalRule = () =>
    editorRef.current?.insert((selected) => ({
      targetValue: `${selected}\n\n---\n\n`,
      select: false,
      deviationStart: 0,
      deviationEnd: 0,
    }));

  return (
    <Root>
      <MdEditor
        {...props}
        onUploadImg={onUploadImg}
        onDrop={onDrop}
        ref={editorRef}
        language={LANGUAGE}
        toolbars={TOOLBARS}
        defToolbars={[
          <NormalToolbar key="horizontal-rule" title="구분선" onClick={insertHorizontalRule}>
            <FontAwesomeIcon icon={faMinus} />
          </NormalToolbar>,
        ]}
        footers={[]}
        preview={false}
        noHighlight
        noKatex
        noMermaid
        noEcharts
        noPrettier
      />
    </Root>
  );
};

const Root = styled.div({
  flex: '1 1 0%',
  minHeight: 0,

  '&&& .md-editor': {
    '--md-color': dsPalette.typePrimary.toString(),
    '--md-scrollbar-bg-color': 'transparent',
    border: 0,
    fontFamily: 'inherit',
  },

  '&&& .md-editor-toolbar-wrapper': {
    height: 'auto',
    padding: '0 0 .75rem',
    border: 0,
  },

  '&&& .md-editor-toolbar, &&& .md-editor-toolbar-left': {
    flexWrap: 'wrap',
    minWidth: 0,
  },

  '&&& .md-editor-toolbar-item': {
    padding: '.25rem',
    borderRadius: '.5rem',
  },

  '&&& .md-editor-toolbar svg': {
    width: '1.25rem',
    height: '1.25rem',
  },

  '&&& .cm-editor': {
    color: 'inherit',
    fontSize: '1.125rem',
  },

  '&&& .cm-scroller': {
    fontFamily: 'inherit',
    lineHeight: 1.5,
  },

  '&&& .cm-content': {
    marginLeft: '0 !important',
  },

  '&&& .cm-line': {
    paddingLeft: 0,
  },

  // 기본값(-0.6px)이면 줄 맨 앞의 커서가 왼쪽으로 밀려나 잘린다.
  '&&& .cm-cursor, &&& .cm-dropCursor': {
    marginLeft: 0,
  },
});

export default WrappedEditor;
