import { Marked, marked, type Token, type Tokens } from 'marked';

const SUMMARY_LENGTH = 500;
const SPACING_CHARACTER = ' ';

const htmlEscapeToText = (text: string) =>
  text.replace(/&#[0-9]*;|&amp;/g, (escapeCode) => {
    if (escapeCode.match(/amp/)) return '&';
    return String.fromCharCode(Number(escapeCode.match(/[0-9]+/)));
  });

// 글 목록과 meta description에 쓰는 요약. 마크다운 문법을 걷어내고 글자만 남긴다.
const plainMarked = new Marked({
  renderer: {
    paragraph({ tokens }) {
      return `${htmlEscapeToText(this.parser.parseInline(tokens))}\r\n`;
    },
    heading({ tokens }) {
      return `${this.parser.parseInline(tokens)}${SPACING_CHARACTER}`;
    },
    strong({ tokens }) {
      return this.parser.parseInline(tokens);
    },
    em({ tokens }) {
      return this.parser.parseInline(tokens);
    },
    del({ tokens }) {
      return this.parser.parseInline(tokens);
    },
    link({ tokens }) {
      return this.parser.parseInline(tokens);
    },
    text(token) {
      return 'tokens' in token && token.tokens ? this.parser.parseInline(token.tokens) : token.text;
    },
    blockquote({ tokens }) {
      return this.parser.parse(tokens);
    },
    list({ items }) {
      return items.map((item) => this.listitem(item)).join('');
    },
    listitem({ tokens }) {
      return this.parser.parse(tokens);
    },
    codespan({ text }) {
      return text;
    },
    br: () => '\n',
    hr: () => '',
    checkbox: () => '',
    code: () => '',
    image: () => '',
    table: () => '',
  },
});

export const renderSummary = (text: string) =>
  plainMarked.parse(text, { async: false }).substring(0, SUMMARY_LENGTH);

const isParagraph = (token: Token): token is Tokens.Paragraph => token.type === 'paragraph';
const isImage = (token: Token): token is Tokens.Image => token.type === 'image';

export const getImagePath = (text: string) =>
  marked
    .lexer(text)
    .filter(isParagraph)
    .flatMap(({ tokens }) => tokens)
    .find(isImage)?.href;
