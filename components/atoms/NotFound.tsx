import React from 'react';
import styled from '@emotion/styled';

import { LinkButton } from '@atoms/Button';
import dsPalette from '@constants/ds-palette';
import { MediaQuery } from '@constants/styles';
import * as T from '@types';
import { Page } from '@utilities/route';

interface Props {
  description: string;
}

const NotFound = ({ description }: Props) => (
  <Root>
    <NotFoundCode>404</NotFoundCode>
    <Description>{description}</Description>
    <LinkButton href={Page.HOME}>홈으로 가기</LinkButton>
  </Root>
);

const Root = styled.div({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: 'calc(100vh - 4rem)',
  padding: '0 1rem',
  color: dsPalette.typePrimary.toString(),
});

const NotFoundCode = styled.div({
  color: dsPalette.themePrimary.toString(),
  fontSize: '6rem',
  fontWeight: 800,
  lineHeight: 1.2,

  [MediaQuery[T.Device.TABLET]]: {
    fontSize: '5rem',
  },
});

const Description = styled.div({
  margin: '0 0 2rem',
  fontSize: '1.5rem',
  textAlign: 'center',
  wordBreak: 'keep-all',

  [MediaQuery[T.Device.TABLET]]: {
    fontSize: '1.125rem',
  },
});

export default NotFound;
