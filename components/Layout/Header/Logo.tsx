import React from 'react';
import styled from '@emotion/styled';
import Link from 'next/link';

import * as T from '@types';
import { SITE_NAME } from '@constants/site';
import { MediaQuery } from '@constants/styles';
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
    marginLeft: '.5rem',

    [MediaQuery[T.Device.MOBILE]]: {
      marginLeft: '.375rem',
    },

    // 가장 좁은 휴대폰에서는 뱃지와 로그인 버튼이 들어갈 자리를 남긴다.
    '@media(max-width: 359px)': {
      display: 'none',
    },
  },
});

export default Logo;
