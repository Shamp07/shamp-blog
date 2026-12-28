import React from 'react';
import styled from '@emotion/styled';

import dsPalette from '@constants/ds-palette';
import { TocItem } from '@hooks/toc';

interface Props {
  items: TocItem[];
  activeId: string;
}

const MIN_ITEMS = 2;

const Toc = ({ items, activeId }: Props) => {
  if (items.length < MIN_ITEMS) return null;

  return (
    <Root aria-label="목차">
      {items.map(({ id, text, depth }) => (
        <Item
          key={id}
          href={`#${encodeURIComponent(id)}`}
          aria-current={id === activeId ? 'location' : undefined}
          style={{ paddingLeft: `${1 + depth * 0.875}rem` }}
        >
          {text}
        </Item>
      ))}
    </Root>
  );
};

const Root = styled.nav({
  position: 'sticky',
  top: '2rem',
  maxHeight: 'calc(100vh - 4rem)',
  overflowY: 'auto',
  borderLeft: `2px solid ${dsPalette.border.toString()}`,
});

const Item = styled.a({
  display: 'block',
  padding: '.3125rem 0 .3125rem 1rem',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.875rem',
  lineHeight: 1.5,
  textDecoration: 'none',
  wordBreak: 'keep-all',
  transition: 'color .125s ease-in 0s',

  '&:hover': {
    color: dsPalette.typePrimary.toString(),
  },

  '&[aria-current]': {
    color: dsPalette.themePrimary.toString(),
    fontWeight: 700,
  },
});

export default Toc;
