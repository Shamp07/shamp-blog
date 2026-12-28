import React from 'react';
import Link from 'next/link';
import styled from '@emotion/styled';

import dsPalette from '@constants/ds-palette';
import { MediaQuery, Radius, Shadow } from '@constants/styles';
import * as T from '@types';
import { getPostPath } from '@utilities/route';

const Neighbors = ({ previous, next }: T.PostNeighbors) => {
  if (!previous && !next) return null;

  return (
    <Root aria-label="다른 글">
      {previous && (
        <Card href={getPostPath(previous)}>
          <Label>이전 글</Label>
          <Title>{previous.title}</Title>
        </Card>
      )}
      {next && (
        <Card href={getPostPath(next)} data-next>
          <Label>다음 글</Label>
          <Title>{next.title}</Title>
        </Card>
      )}
    </Root>
  );
};

const Root = styled.nav({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '1rem',
  marginTop: '1rem',

  [MediaQuery[T.Device.MOBILE]]: {
    gridTemplateColumns: '1fr',
    margin: '1rem 1rem 0',
  },
});

const Card = styled(Link)({
  minWidth: 0,
  padding: '1.25rem 1.5rem',
  borderRadius: Radius.LARGE,
  background: dsPalette.themeWhite.toString(),
  boxShadow: Shadow.CARD,
  color: dsPalette.typePrimary.toString(),
  textDecoration: 'none',

  '&:hover > strong': {
    color: dsPalette.themePrimary.toString(),
  },

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
    outlineOffset: '2px',
  },

  // 다음 글은 이전 글이 없어도 오른쪽에 둔다.
  '&[data-next]': {
    gridColumn: 2,
    textAlign: 'right',

    [MediaQuery[T.Device.MOBILE]]: {
      gridColumn: 1,
    },
  },
});

const Label = styled.span({
  display: 'block',
  marginBottom: '.25rem',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.875rem',
});

const Title = styled.strong({
  display: 'block',
  overflow: 'hidden',
  fontWeight: 700,
  lineHeight: 1.5,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  transition: 'color .125s ease-in 0s',
});

export default Neighbors;
