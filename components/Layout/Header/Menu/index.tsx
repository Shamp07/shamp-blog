import React from 'react';
import { observer } from 'mobx-react-lite';
import styled from '@emotion/styled';

import { useAuth } from '@hooks/auth';
import Authed from './Authed';
import Unauthed from './Unauthed';

const Menu = () => {
  const { isLoading, data } = useAuth();

  if (isLoading) return null;

  const userMenu = data ? <Authed /> : <Unauthed />;

  return (
    <Root>
      {userMenu}
    </Root>
  );
};

const Root = styled.div({
  display: 'flex',
});

export default observer(Menu);
