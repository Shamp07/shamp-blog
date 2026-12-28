import { RefObject, useEffect, useState } from 'react';

export interface TocItem {
  id: string;
  text: string;
  depth: number;
}

// 제목이 화면 위에서 이만큼 안쪽에 들어오면 그 부분을 읽고 있다고 본다.
const ACTIVE_OFFSET = 120;

export const useToc = (contentRef: RefObject<HTMLElement | null>, content: string) => {
  const [items, setItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const headings = Array.from(
      contentRef.current?.querySelectorAll<HTMLElement>('h1[id], h2[id], h3[id]') ?? [],
    );
    // 글마다 쓰는 제목 단계가 달라서(h1 다음에 h3 등), 실제로 쓴 단계만으로 들여쓰기를 정한다.
    const levels = [...new Set(headings.map(({ tagName }) => tagName))].sort();

    setItems(
      headings.map(({ id, textContent, tagName }) => ({
        id,
        text: textContent ?? '',
        depth: levels.indexOf(tagName),
      })),
    );

    const onScroll = () => {
      const passed = headings.filter(
        (heading) => heading.getBoundingClientRect().top <= ACTIVE_OFFSET,
      );
      // 마지막 부분이 짧으면 제목이 위까지 올라오지 못하므로, 끝까지 내렸을 때는 마지막 제목으로 본다.
      const isBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      setActiveId((isBottom ? headings.at(-1) : passed.at(-1))?.id ?? '');
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [contentRef, content]);

  return { items, activeId };
};
