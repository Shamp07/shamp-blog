import React, { ReactNode } from 'react';
import styled from '@emotion/styled';
import RawModal from '@mui/material/Modal';
import RawBox from '@mui/material/Box';
import Fade from '@mui/material/Fade';

import stores from '@stores';
import * as T from '@types';
import dsPalette from '@constants/ds-palette';
import { MediaQuery } from '@constants/styles';

const TITLE_ID = 'modal-title';
const DESCRIPTION_ID = 'modal-description';

interface Props {
  children: ReactNode;
  title: string;
  description: string;
}

const Modal = ({ children, title, description }: Props) => {
  const { utilStore } = stores();
  const onClose = () => utilStore.closePopup();

  return (
    <StyledModal
      open
      onClose={onClose}
      closeAfterTransition
      slotProps={{ backdrop: { transitionDuration: 200 } }}
    >
      <Fade in>
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 포커스와 닫기는 MUI가 관리한다 */}
        <Box role="dialog" aria-modal aria-labelledby={TITLE_ID} aria-describedby={DESCRIPTION_ID}>
          <Title id={TITLE_ID}>{title}</Title>
          <Description id={DESCRIPTION_ID}>{description}</Description>
          {children}
        </Box>
      </Fade>
    </StyledModal>
  );
};

const StyledModal = styled(RawModal)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  '& > .MuiBackdrop-root': {
    background: dsPalette.typePrimary.alpha(0.4).toString(),
  },
});

const Box = styled(RawBox)({
  boxSizing: 'border-box',
  width: '24rem',
  maxWidth: 'calc(100% - 2rem)',
  padding: '2rem',
  borderRadius: '1rem',
  background: dsPalette.themeWhite.toString(),
  boxShadow: 'rgb(0 0 0 / 12%) 0 12px 32px 0',
  color: dsPalette.typePrimary.toString(),
  wordBreak: 'keep-all',

  '&:focus': {
    outline: 0,
  },

  [MediaQuery[T.Device.MOBILE]]: {
    padding: '1.5rem',
  },
});

const Title = styled.h2({
  fontSize: '1.25rem',
  fontWeight: 800,
  lineHeight: 1.5,
});

const Description = styled.p({
  margin: '.5rem 0 0',
  color: dsPalette.typeSecond.darken(0.2).toString(),
  fontSize: '1rem',
  lineHeight: 1.6,
});

export default Modal;
