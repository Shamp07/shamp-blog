import { diffArrays } from 'diff';

type Kind = 'same' | 'removed' | 'added';

export interface Part {
  kind: Kind;
  text: string;
}

export interface Line {
  parts: Part[];
  isChanged: boolean;
}

export interface Comparison {
  lines: Line[];
  changeCount: number;
}

// 글을 통째로 새로 쓴 경우 계산이 끝없이 길어지지 않게 한다.
const DIFF_TIMEOUT = 2000;

const LINE_BREAK = '↵';

// 눈에 보이지 않는 줄바꿈 방식과 줄 끝 공백의 차이는 비교하지 않는다.
const normalize = (text: string) =>
  text
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .trim();

// 한국어는 글자 단위로 비교하면 조각나서 읽기 어려우므로 어절 단위로 비교한다.
const tokenize = (text: string) => text.match(/\s+|\S+/g) ?? [];

const getParts = (original: string, polished: string): Part[] => {
  const changes = diffArrays(tokenize(original), tokenize(polished), { timeout: DIFF_TIMEOUT });
  if (!changes) {
    return [
      { kind: 'removed', text: original },
      { kind: 'added', text: polished },
    ];
  }

  return changes.map(({ value, added, removed }) => {
    const text = value.join('');
    if (added) return { kind: 'added', text };
    return { kind: removed ? 'removed' : 'same', text };
  });
};

// 바뀐 곳마다 원문과 다듬은 글을 한 쌍으로 묶는다. 띄어쓰기 한 칸만 사이에 둔 변경은 한 곳으로 본다.
const mergeChanges = (parts: Part[]) => {
  const merged: Part[] = [];
  let removed = '';
  let added = '';

  const flush = () => {
    // 양쪽 끝에 똑같이 남은 빈칸은 바뀐 것이 아니다.
    const hasCommonSpace = /\S +$/.test(removed) && /\S +$/.test(added);
    if (hasCommonSpace) {
      removed = removed.trimEnd();
      added = added.trimEnd();
    }

    if (removed) merged.push({ kind: 'removed', text: removed });
    if (added) merged.push({ kind: 'added', text: added });
    if (hasCommonSpace) merged.push({ kind: 'same', text: ' ' });
    removed = '';
    added = '';
  };

  parts.forEach(({ kind, text }, index) => {
    if (kind === 'removed') removed += text;
    else if (kind === 'added') added += text;
    else if (/^ +$/.test(text) && (removed || added) && index < parts.length - 1) {
      removed += text;
      added += text;
    } else {
      flush();
      merged.push({ kind, text });
    }
  });
  flush();

  return merged;
};

const countChanges = (parts: Part[]) =>
  parts.filter(
    ({ kind }, index) =>
      kind === 'removed' || (kind === 'added' && parts[index - 1]?.kind !== 'removed'),
  ).length;

// 화면에 한 문단씩 보여 줄 수 있게 줄로 나눈다. 바뀐 줄바꿈은 기호로 표시한다.
const splitLines = (parts: Part[]) => {
  const lines: Line[] = [];
  let line: Part[] = [];

  const endLine = () => {
    if (line.some(({ text }) => text.trim())) {
      lines.push({ parts: line, isChanged: line.some(({ kind }) => kind !== 'same') });
    }
    line = [];
  };

  for (const [index, { kind, text }] of parts.entries()) {
    // 빈칸이 줄바꿈으로 바뀐 곳은 줄바꿈 기호만 보여도 충분하다.
    if (kind === 'removed' && /^ +$/.test(text) && parts[index + 1]?.kind === 'added') continue;

    // 지운 줄바꿈에서는 줄을 바꾸지 않아야 이어진 문장이 한 줄로 보인다.
    if (kind === 'removed') {
      line.push({ kind, text: text.replace(/\n+/g, LINE_BREAK) });
      continue;
    }

    text.split(/\n+/).forEach((piece, order) => {
      if (order > 0) {
        if (kind === 'added') line.push({ kind, text: LINE_BREAK });
        endLine();
      }
      if (piece) line.push({ kind, text: piece });
    });
  }
  endLine();

  return lines;
};

export const compare = (original: string, polished: string): Comparison => {
  const parts = mergeChanges(getParts(normalize(original), normalize(polished)));

  return { lines: splitLines(parts), changeCount: countChanges(parts) };
};
