import React, { useState } from 'react';
import styled from '@emotion/styled';
import Tooltip from '@mui/material/Tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faCircleInfo } from '@fortawesome/free-solid-svg-icons';

import dsPalette from '@constants/ds-palette';
import { Radius } from '@constants/styles';

const DESCRIPTION = '다듬은 글은 AI가 맞춤법, 띄어쓰기, 가독성 등을 조정해서 보여 줍니다.';

interface Props {
  isAi: boolean;
  onChange(isAi: boolean): void;
}

const ContentTabs = ({ isAi, onChange }: Props) => {
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  return (
    <Root>
      <Tabs aria-label="글 보기 방식">
        <Tab type="button" aria-pressed={isAi} onClick={() => onChange(true)}>
          <FontAwesomeIcon icon={faCircleCheck} />
          다듬은 글
        </Tab>
        <Tab type="button" aria-pressed={!isAi} onClick={() => onChange(false)}>
          원문
        </Tab>
      </Tabs>
      {/* 마우스를 올릴 수 없는 터치 화면에서는 눌러서 연다. */}
      <Tooltip
        title={DESCRIPTION}
        describeChild
        placement="bottom-end"
        open={isInfoOpen}
        onOpen={() => setIsInfoOpen(true)}
        onClose={() => setIsInfoOpen(false)}
        leaveTouchDelay={5000}
        slotProps={{ tooltip: { sx: tooltipStyle } }}
      >
        <Info type="button" aria-label="다듬은 글 설명" onClick={() => setIsInfoOpen(true)}>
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
  justifyContent: 'space-between',
});

const Tabs = styled.fieldset({
  display: 'flex',
  gap: '1.5rem',
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 0,
});

const Tab = styled.button({
  display: 'flex',
  alignItems: 'center',
  gap: '.375rem',
  height: '2.75rem',
  // 고른 탭의 밑줄이 아래 구분선을 덮게 한다.
  marginBottom: '-1px',
  padding: 0,
  border: 0,
  borderBottom: '2px solid transparent',
  background: 'transparent',
  color: dsPalette.typeSecond.toString(),
  fontFamily: 'inherit',
  fontSize: '.9375rem',
  fontWeight: 700,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  transition: 'color .125s ease-in 0s',

  '&:hover': {
    color: dsPalette.typePrimary.toString(),
  },

  '&[aria-pressed="true"]': {
    borderBottomColor: dsPalette.themePrimary.toString(),
    color: dsPalette.themePrimary.toString(),
  },

  '&:focus-visible': {
    borderRadius: '.25rem',
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
  },
});

const Info = styled.button({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  width: '2.75rem',
  height: '2.75rem',
  padding: 0,
  border: 0,
  background: 'transparent',
  color: dsPalette.typeDisabled.toString(),
  fontSize: '1rem',
  cursor: 'pointer',
  transition: 'color .125s ease-in 0s',

  '&:hover': {
    color: dsPalette.themePrimary.toString(),
  },

  '&:focus-visible': {
    borderRadius: '.25rem',
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
  },
});

export default ContentTabs;
