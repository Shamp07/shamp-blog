import React from 'react';
import styled from '@emotion/styled';
import Tooltip from '@mui/material/Tooltip';

import dsPalette from '@constants/ds-palette';
import { Radius } from '@constants/styles';

const DESCRIPTION = '다듬은 글은 AI가 맞춤법, 띄어쓰기, 가독성 등을 조정해서 보여 줍니다.';

interface Props {
  isAi: boolean;
  onChange(isAi: boolean): void;
}

const AiToggle = ({ isAi, onChange }: Props) => (
  <Tooltip title={DESCRIPTION} describeChild slotProps={{ tooltip: { sx: tooltipStyle } }}>
    <Root aria-label="글 보기 방식">
      <Option type="button" aria-pressed={isAi} onClick={() => onChange(true)}>
        다듬은 글
      </Option>
      <Option type="button" aria-pressed={!isAi} onClick={() => onChange(false)}>
        원문
      </Option>
    </Root>
  </Tooltip>
);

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

const Root = styled.fieldset({
  display: 'inline-flex',
  flexShrink: 0,
  minWidth: 0,
  margin: 0,
  padding: '.1875rem',
  border: 0,
  borderRadius: '1.5rem',
  background: dsPalette.surface.toString(),
});

const Option = styled.button({
  height: '1.625rem',
  padding: '0 .875rem',
  border: 0,
  borderRadius: '1.5rem',
  background: 'transparent',
  color: dsPalette.typeSecond.toString(),
  fontFamily: 'inherit',
  fontSize: '.875rem',
  fontWeight: 700,
  whiteSpace: 'nowrap',
  cursor: 'pointer',

  '&[aria-pressed="true"]': {
    background: dsPalette.themeWhite.toString(),
    boxShadow: 'rgb(0 0 0 / 10%) 0 1px 3px 0',
    color: dsPalette.themePrimary.toString(),
  },

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
  },
});

export default AiToggle;
