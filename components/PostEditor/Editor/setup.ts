import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { languages } from '@codemirror/language-data';
import { Prec } from '@codemirror/state';
import { tags } from '@lezer/highlight';
import KO_KR from '@vavt/cm-extension/dist/locale/ko-KR';
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';
import { config } from 'md-editor-rt';
import 'md-editor-rt/lib/style.css';

import dsPalette from '@constants/ds-palette';
import { FontFamily } from '@constants/styles/fonts';

export const LANGUAGE = 'ko-KR';

const highlightStyle = HighlightStyle.define([
  { tag: tags.heading1, fontSize: '2.5rem' },
  { tag: tags.heading2, fontSize: '2rem' },
  { tag: tags.heading3, fontSize: '1.5rem' },
  { tag: tags.heading, color: dsPalette.typePrimary.toString(), fontWeight: 800 },
  { tag: tags.monospace, fontFamily: `${FontFamily.JETBRAINS_MONO}, monospace` },
  { tag: tags.processingInstruction, color: '#CCCCCC' },
]);

config({
  editorConfig: {
    languageUserDefined: { [LANGUAGE]: KO_KR },
  },
  // 넘기지 않으면 unpkg.com에서 불러온다.
  editorExtensions: {
    cropper: { instance: Cropper },
  },
  codeMirrorExtensions: (extensions) => [
    { type: 'postHighlight', extension: Prec.highest(syntaxHighlighting(highlightStyle)) },
    ...extensions
      // 긴 주소를 "..."로 줄여 보여 주는 기능은 쓰지 않는다.
      .filter(({ type }) => type !== 'linkShortener')
      // 기본 설정은 취소선, 표, 할 일 목록 같은 GFM 문법을 인식하지 못한다.
      .map((item) =>
        item.type === 'markdown'
          ? { ...item, extension: markdown({ base: markdownLanguage, codeLanguages: languages }) }
          : item,
      ),
  ],
});
