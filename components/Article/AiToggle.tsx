import React, { useState } from 'react';
import styled from '@emotion/styled';
import Tooltip from '@mui/material/Tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';

import dsPalette from '@constants/ds-palette';
import { DeviceWidth, Radius } from '@constants/styles';
import * as T from '@types';

const DESCRIPTION = '다듬은 글은 AI가 맞춤법, 띄어쓰기, 가독성 등을 조정해서 보여 줍니다.';

interface Props {
  isAi: boolean;
  onChange(isAi: boolean): void;
}

const AiToggle = ({ isAi, onChange }: Props) => {
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  return (
    <Root>
      <Tooltip
        title={DESCRIPTION}
        describeChild
        disableTouchListener
        slotProps={{ tooltip: { sx: tooltipStyle } }}
      >
        <Options aria-label="글 보기 방식">
          <Option type="button" aria-pressed={isAi} onClick={() => onChange(true)}>
            다듬은 글
          </Option>
          <Option type="button" aria-pressed={!isAi} onClick={() => onChange(false)}>
            원문
          </Option>
        </Options>
      </Tooltip>
      {/* 토글과 툴팁을 나눠야 토글을 누른 직후에 눌러도 바로 닫히지 않는다. */}
      <Tooltip
        title={DESCRIPTION}
        describeChild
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
  display: 'inline-flex',
  alignItems: 'center',
});

// 마우스를 올릴 수 없는 화면에서만 보인다. 토글이 오른쪽 끝에 붙도록 토글 앞에 둔다.
const Info = styled.button({
  display: 'none',
  order: -1,
  alignItems: 'center',
  justifyContent: 'center',
  width: '2rem',
  height: '2rem',
  padding: 0,
  border: 0,
  borderRadius: '50%',
  background: 'transparent',
  color: dsPalette.typeDisabled.toString(),
  fontSize: '1rem',
  cursor: 'pointer',

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
  },

  [`@media(hover: none), (max-width: ${DeviceWidth[T.Device.MOBILE]}px)`]: {
    display: 'inline-flex',
  },
});

const Options = styled.fieldset({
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
