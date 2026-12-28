import React from 'react';
import styled from '@emotion/styled';

import stores from '@stores';
import Modal from '@atoms/Modal';
import dsPalette from '@constants/ds-palette';

const ConfirmPopup = () => {
  const { utilStore } = stores();
  const { popup } = utilStore;
  const { title, description, confirmText = '확인', isDanger = false, callback } = popup;

  const onClose = () => utilStore.closePopup();
  const onConfirm = () => {
    if (callback) callback();
    onClose();
  };

  return (
    <Modal title={title} description={description}>
      <Footer>
        <CancelButton type="button" onClick={onClose}>
          취소
        </CancelButton>
        <ConfirmButton type="button" isDanger={isDanger} onClick={onConfirm}>
          {confirmText}
        </ConfirmButton>
      </Footer>
    </Modal>
  );
};

const Footer = styled.div({
  display: 'flex',
  gap: '.75rem',
  marginTop: '2rem',
});

const PopupButton = styled.button({
  flex: '1 1 0%',
  height: '2.75rem',
  padding: '0 1rem',
  border: 0,
  borderRadius: '1.375rem',
  fontFamily: 'inherit',
  fontSize: '1rem',
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'background .125s ease-in 0s',

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
    outlineOffset: '2px',
  },
});

const CancelButton = styled(PopupButton)({
  background: dsPalette.tag.background.toString(),
  color: dsPalette.typePrimary.toString(),

  '&:hover': {
    background: dsPalette.themeBackground.toString(),
  },
});

const ConfirmButton = styled(PopupButton, {
  shouldForwardProp: (prop) => prop !== 'isDanger',
})<{ isDanger: boolean }>(({ isDanger }) => {
  const color = isDanger ? dsPalette.themeDanger : dsPalette.themePrimary;

  return {
    background: color.toString(),
    color: dsPalette.typeWhite.toString(),

    '&:hover': {
      background: color.darken(0.12).toString(),
    },
  };
});

export default ConfirmPopup;
