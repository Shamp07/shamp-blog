import React from 'react';
import styled from '@emotion/styled';
import Link from 'next/link';

import { SITE_NAME } from '@constants/site';
import { Page } from '@utilities/route';

import { LogoIcon, LogoTitleIcon } from './LogoIcons';

const Logo = () => (
  <Root>
    <Wrapper href={Page.HOME} aria-label={`${SITE_NAME} 홈`}>
      <LogoIcon />
      <LogoTitleIcon />
    </Wrapper>
  </Root>
);

const Root = styled.div({
  display: 'flex',
  justifyContent: 'center',
  cursor: 'pointer',
});

const Wrapper = styled(Link)({
  display: 'flex',
  alignItems: 'center',
  textDecorationLine: 'none',

  '& > svg:last-of-type': {
    marginLeft: '1rem',
  },
});

export default Logo;
