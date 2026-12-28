import React from 'react';
import styled from '@emotion/styled';

import stores from '@stores';
import Modal from '@atoms/Modal';
import Button from '@atoms/Button';

const AlertPopup = () => {
  const { utilStore } = stores();
  const { title, description, confirmText = '확인' } = utilStore.popup;

  return (
    <Modal title={title} description={description}>
      <Footer>
        <Button fullWidth onClick={() => utilStore.closePopup()}>
          {confirmText}
        </Button>
      </Footer>
    </Modal>
  );
};

const Footer = styled.div({
  marginTop: '2rem',
});

export default AlertPopup;
