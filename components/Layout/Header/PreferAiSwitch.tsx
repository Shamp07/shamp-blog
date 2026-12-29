import React, { useState } from 'react';
import styled from '@emotion/styled';
import Tooltip from '@mui/material/Tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';

import dsPalette from '@constants/ds-palette';
import { MediaQuery, Radius } from '@constants/styles';
import { usePreferAi } from '@hooks/preference';
import * as T from '@types';

const DESCRIPTION =
  '직접 쓴 글을 AI로 다듬은 버전이 기본으로 보입니다. 글 본문에 있는 토글로 언제든지 원문으로 바꿔 볼 수 있습니다.';

const PreferAiSwitch = () => {
  const { preferAi, setPreferAi } = usePreferAi();
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  return (
    <Root>
      <Switch
        type="button"
        role="switch"
        aria-checked={preferAi}
        aria-label="AI가 다듬은 글 먼저 보기"
        onClick={() => setPreferAi(!preferAi)}
      >
        AI
        <Track />
      </Switch>
      {/* 마우스를 올릴 수 없는 터치 화면에서는 눌러서 연다. */}
      <Tooltip
        title={DESCRIPTION}
        describeChild
        open={isInfoOpen}
        onOpen={() => setIsInfoOpen(true)}
        onClose={() => setIsInfoOpen(false)}
        leaveTouchDelay={5000}
        slotProps={{ tooltip: { sx: tooltipStyle } }}
      >
        <Info type="button" aria-label="AI 설명" onClick={() => setIsInfoOpen(true)}>
          <FontAwesomeIcon icon={faCircleInfo} />
        </Info>
      </Tooltip>
    </Root>
  );
};

const tooltipStyle = {
  maxWidth: '16rem',
  padding: '.75rem 1rem',
  borderRadius: Radius.SMALL,
  background: dsPalette.typePrimary.toString(),
  fontFamily: 'inherit',
  fontSize: '.8125rem',
  fontWeight: 400,
  lineHeight: 1.6,
  wordBreak: 'keep-all',
};

const Root = styled.div({
  display: 'flex',
  alignItems: 'center',
});

const Info = styled.button({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '1.5rem',
  height: '2rem',
  padding: 0,
  border: 0,
  borderRadius: '.5rem',
  background: 'transparent',
  color: dsPalette.typeDisabled.toString(),
  fontSize: '.875rem',
  cursor: 'help',
  transition: 'color .125s ease-in 0s',

  // 가장 좁은 휴대폰에서는 로그인 버튼이 밀려나므로 숨긴다.
  '@media(max-width: 350px)': {
    display: 'none',
  },

  '&:hover, &:focus-visible': {
    color: dsPalette.themePrimary.toString(),
  },

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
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

const Switch = styled.button({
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

  '&[aria-checked="true"] > span': {
    background: dsPalette.themePrimary.toString(),

    '&::after': {
      transform: 'translateX(1rem)',
    },
  },
});

export default PreferAiSwitch;
