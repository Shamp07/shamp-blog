import React from 'react';
import styled from '@emotion/styled';

import stores from '@stores';
import Modal from '@atoms/Modal';
import Button from '@atoms/Button';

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
        <Button variant="secondary" onClick={onClose}>
          취소
        </Button>
        <Button variant={isDanger ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmText}
        </Button>
      </Footer>
    </Modal>
  );
};

const Footer = styled.div({
  display: 'flex',
  gap: '.75rem',
  marginTop: '2rem',

  '& > button': {
    flex: '1 1 0%',
  },
});

export default ConfirmPopup;
