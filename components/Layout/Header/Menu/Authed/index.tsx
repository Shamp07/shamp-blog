import React from 'react';
import styled from '@emotion/styled';

import { LinkButton } from '@atoms/Button';
import { MediaQuery } from '@constants/styles';
import * as T from '@types';
import { Page } from '@utilities/route';
import { useAuth } from '@hooks/auth';
import Profile from './Profile';

const Authed = () => {
  const { data } = useAuth();

  const isAdmin = data?.role === T.USER_ROLE.ADMIN;

  const writeButton = isAdmin ? (
    <Write href={Page.WRITE} size="small">
      글 작성
    </Write>
  ) : null;

  return (
    <Root>
      {writeButton}
      <Profile />
    </Root>
  );
};

const Root = styled.div({
  display: 'flex',
  alignItems: 'center',
  gap: '.5rem',
});

const Write = styled(LinkButton)({
  [MediaQuery[T.Device.MOBILE]]: {
    display: 'none',
  },
});

export default Authed;
