import React, { useState } from 'react';
import styled from '@emotion/styled';
import CircularProgress from '@mui/material/CircularProgress';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faRotateRight } from '@fortawesome/free-solid-svg-icons';

import PolishModal from '@components/PolishModal';
import dsPalette from '@constants/ds-palette';
import { useAuth } from '@hooks/auth';
import * as T from '@types';

interface Props {
  status?: T.AiStatus;
  isRequesting: boolean;
  onRequest(instruction: string): void;
}

const AiMark = ({ status, isRequesting, onRequest }: Props) => {
  const { data: userData } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (status === T.AI_STATUS.DONE) {
    return (
      <Done>
        <FontAwesomeIcon icon={faCircleCheck} />
        AI가 다듬은 글
      </Done>
    );
  }

  if (status === T.AI_STATUS.PROCESSING || isRequesting) {
    return (
      <Processing>
        <CircularProgress size="1em" color="inherit" aria-hidden />
        AI가 다듬는 중
      </Processing>
    );
  }

  // 실패는 글쓴이만 알면 된다.
  if (status === T.AI_STATUS.FAILED && userData?.role === T.USER_ROLE.ADMIN) {
    return (
      <>
        <Retry type="button" onClick={() => setIsModalOpen(true)}>
          <FontAwesomeIcon icon={faRotateRight} />
          AI 다듬기 실패, 다시 시도
        </Retry>
        {isModalOpen && <PolishModal onSubmit={onRequest} onClose={() => setIsModalOpen(false)} />}
      </>
    );
  }

  return null;
};

const Processing = styled.output({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '.375em',
  whiteSpace: 'nowrap',
});

const Done = styled.span({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '.375em',
  whiteSpace: 'nowrap',
  color: dsPalette.themePrimary.toString(),
  fontWeight: 700,
});

const Retry = styled.button({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '.375em',
  padding: 0,
  border: 0,
  background: 'transparent',
  color: dsPalette.themeDanger.toString(),
  font: 'inherit',
  fontWeight: 700,
  whiteSpace: 'nowrap',
  cursor: 'pointer',

  '&:hover': {
    textDecoration: 'underline',
  },

  '&:focus-visible': {
    borderRadius: '.25rem',
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
    outlineOffset: '2px',
  },
});

export default AiMark;
