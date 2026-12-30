import React, { useId, useMemo, useState } from 'react';
import styled from '@emotion/styled';
import Dialog from '@mui/material/Dialog';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

import dsPalette from '@constants/ds-palette';
import { MediaQuery, Radius, Shadow } from '@constants/styles';
import * as T from '@types';
import { compare, Line, Part } from '@utilities/compare';

interface Props {
  original: string;
  polished: string;
  onClose(): void;
}

// 바뀐 줄 사이에 숨긴 줄이 몇 개인지 함께 담는다.
interface Row {
  key: number;
  line?: Line;
  hiddenCount?: number;
}

const getRows = (lines: Line[], isChangedOnly: boolean) => {
  const rows: Row[] = [];
  let hiddenCount = 0;

  const flush = (key: number) => {
    if (hiddenCount) rows.push({ key: key - 0.5, hiddenCount });
    hiddenCount = 0;
  };

  lines.forEach((line, index) => {
    if (isChangedOnly && !line.isChanged) {
      hiddenCount += 1;
      return;
    }
    flush(index);
    rows.push({ key: index, line });
  });
  flush(lines.length);

  return rows;
};

const renderPart = ({ kind, text }: Part, index: number) => {
  if (kind === 'removed') return <Removed key={index}>{text}</Removed>;
  if (kind === 'added') return <Added key={index}>{text}</Added>;
  return <React.Fragment key={index}>{text}</React.Fragment>;
};

const CompareDialog = ({ original, polished, onClose }: Props) => {
  const titleId = useId();
  const [isChangedOnly, setIsChangedOnly] = useState(true);

  const { lines, changeCount } = useMemo(() => compare(original, polished), [original, polished]);

  const rows = getRows(lines, isChangedOnly).map(({ key, line, hiddenCount }) =>
    line ? (
      <Paragraph key={key}>{line.parts.map(renderPart)}</Paragraph>
    ) : (
      <Hidden key={key}>그대로인 {hiddenCount}줄</Hidden>
    ),
  );

  return (
    <StyledDialog open onClose={onClose} aria-labelledby={titleId}>
      <Header>
        <TitleRow>
          <Title id={titleId}>다듬은 글 비교</Title>
          <CloseButton type="button" aria-label="닫기" onClick={onClose}>
            <FontAwesomeIcon icon={faXmark} />
          </CloseButton>
        </TitleRow>
        {changeCount > 0 && (
          <Toolbar>
            <Legend>
              <strong>{changeCount.toLocaleString('ko-KR')}곳 바뀜</strong>
              <Removed>원문</Removed>
              <Added>다듬은 글</Added>
            </Legend>
            <Options aria-label="보기 범위">
              <Option
                type="button"
                aria-pressed={isChangedOnly}
                onClick={() => setIsChangedOnly(true)}
              >
                바뀐 곳만
              </Option>
              <Option
                type="button"
                aria-pressed={!isChangedOnly}
                onClick={() => setIsChangedOnly(false)}
              >
                전체
              </Option>
            </Options>
          </Toolbar>
        )}
      </Header>
      {/* 키보드로도 스크롤할 수 있게 한다. */}
      <Body tabIndex={0} aria-label="비교 내용">
        {changeCount > 0 ? rows : <Empty>바뀐 곳이 없습니다. 원문과 똑같습니다.</Empty>}
      </Body>
    </StyledDialog>
  );
};

const StyledDialog = styled(Dialog)({
  '& .MuiBackdrop-root': {
    background: dsPalette.typePrimary.alpha(0.4).toString(),
  },

  '& .MuiDialog-paper': {
    width: '48rem',
    maxWidth: 'calc(100% - 2rem)',
    maxHeight: 'calc(100% - 4rem)',
    margin: 0,
    borderRadius: Radius.LARGE,
    boxShadow: Shadow.FLOATING,
    color: dsPalette.typePrimary.toString(),

    // 좁은 화면에서는 본문을 넓게 보도록 화면을 가득 채운다.
    [MediaQuery[T.Device.MOBILE]]: {
      width: '100%',
      maxWidth: '100%',
      height: '100%',
      maxHeight: '100%',
      borderRadius: 0,
    },
  },
});

const Header = styled.header({
  flexShrink: 0,
  padding: '1.5rem 2rem 1rem',
  borderBottom: `1px solid ${dsPalette.border.toString()}`,

  [MediaQuery[T.Device.MOBILE]]: {
    padding: '1rem',
  },
});

const TitleRow = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
});

const Title = styled.h2({
  margin: 0,
  fontSize: '1.25rem',
  fontWeight: 800,
  lineHeight: 1.5,
});

const CloseButton = styled.button({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '2rem',
  height: '2rem',
  marginRight: '-.5rem',
  padding: 0,
  border: 0,
  borderRadius: '50%',
  background: 'transparent',
  color: dsPalette.typeSecond.toString(),
  fontSize: '1.125rem',
  cursor: 'pointer',

  '&:hover': {
    background: dsPalette.surface.toString(),
  },

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
  },
});

const Toolbar = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '.75rem',
  marginTop: '.75rem',
});

const Legend = styled.div({
  display: 'flex',
  alignItems: 'center',
  gap: '.5rem',
  fontSize: '.875rem',

  '& > strong': {
    marginRight: '.25rem',
    fontWeight: 700,
  },
});

const Options = styled.fieldset({
  display: 'inline-flex',
  minWidth: 0,
  margin: 0,
  padding: '.1875rem',
  border: 0,
  borderRadius: '1.5rem',
  background: dsPalette.surface.toString(),
});

const Option = styled.button({
  height: '1.625rem',
  padding: '0 .75rem',
  border: 0,
  borderRadius: '1.5rem',
  background: 'transparent',
  color: dsPalette.typeSecond.toString(),
  fontFamily: 'inherit',
  fontSize: '.8125rem',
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

const Body = styled.section({
  overflowY: 'auto',
  padding: '1.5rem 2rem 2rem',
  fontSize: '1rem',
  lineHeight: 1.9,

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
    outlineOffset: '-2px',
  },

  [MediaQuery[T.Device.MOBILE]]: {
    flex: 1,
    padding: '1.25rem 1rem 2rem',
  },
});

const Paragraph = styled.p({
  margin: '0 0 1rem',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  wordBreak: 'keep-all',

  '&:last-child': {
    marginBottom: 0,
  },
});

const Hidden = styled.div({
  display: 'flex',
  alignItems: 'center',
  gap: '.75rem',
  margin: '0 0 1rem',
  color: dsPalette.typeDisabled.toString(),
  fontSize: '.8125rem',
  whiteSpace: 'nowrap',

  '&::before, &::after': {
    content: '""',
    flex: 1,
    borderTop: `1px solid ${dsPalette.surface.toString()}`,
  },

  '&:last-child': {
    marginBottom: 0,
  },
});

const Removed = styled.del({
  marginRight: '.125rem',
  padding: '.125rem .25rem',
  borderRadius: '.25rem',
  background: dsPalette.themeDangerSoft.toString(),
  color: dsPalette.themeDanger.toString(),
  boxDecorationBreak: 'clone',
  WebkitBoxDecorationBreak: 'clone',
});

const Added = styled.ins({
  padding: '.125rem .25rem',
  borderRadius: '.25rem',
  background: dsPalette.themePrimarySoft.toString(),
  color: dsPalette.themePrimary.toString(),
  fontWeight: 600,
  textDecoration: 'none',
  boxDecorationBreak: 'clone',
  WebkitBoxDecorationBreak: 'clone',
});

const Empty = styled.p({
  margin: '1rem 0',
  color: dsPalette.typeSecond.toString(),
  textAlign: 'center',
});

export default CompareDialog;
