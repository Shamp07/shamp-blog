import React from 'react';
import styled from '@emotion/styled';

import dsPalette from '@constants/ds-palette';
import { MediaQuery } from '@constants/styles';
import { usePreferAi } from '@hooks/preference';
import * as T from '@types';

const PreferAiSwitch = () => {
  const { preferAi, setPreferAi } = usePreferAi();

  return (
    <Root
      type="button"
      role="switch"
      aria-checked={preferAi}
      aria-label="AI 글 먼저 보기"
      onClick={() => setPreferAi(!preferAi)}
    >
      <span>
        AI<Detail> 글 먼저 보기</Detail>
      </span>
      <Track />
    </Root>
  );
};

const Detail = styled.span({
  [MediaQuery[T.Device.MOBILE]]: {
    display: 'none',
  },
});

const Track = styled.span({
  position: 'relative',
  width: '2.25rem',
  height: '1.25rem',
  borderRadius: '1.25rem',
  background: dsPalette.typeDisabled.toString(),
  transition: 'background .125s ease-in 0s',

  '&::after': {
    content: '""',
    position: 'absolute',
    top: '.125rem',
    left: '.125rem',
    width: '1rem',
    height: '1rem',
    borderRadius: '50%',
    background: dsPalette.themeWhite.toString(),
    transition: 'transform .125s ease-in 0s',
  },
});

const Root = styled.button({
  display: 'flex',
  alignItems: 'center',
  gap: '.5rem',
  height: '2rem',
  padding: '0 .5rem',
  border: 0,
  borderRadius: '1.5rem',
  background: 'transparent',
  color: dsPalette.typeSecond.toString(),
  fontFamily: 'inherit',
  fontSize: '.875rem',
  fontWeight: 700,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  transition: 'background .125s ease-in 0s, color .125s ease-in 0s',

  [MediaQuery[T.Device.MOBILE]]: {
    gap: '.375rem',
    padding: 0,
  },

  '&:hover': {
    background: dsPalette.surface.toString(),
  },

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
  },

  '&[aria-checked="true"]': {
    color: dsPalette.themePrimary.toString(),
  },

  '&[aria-checked="true"] > span:last-of-type': {
    background: dsPalette.themePrimary.toString(),

    '&::after': {
      transform: 'translateX(1rem)',
    },
  },
});

export default PreferAiSwitch;
