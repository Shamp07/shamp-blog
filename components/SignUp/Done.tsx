import React from 'react';
import styled from '@emotion/styled';

import { LinkButton } from '@atoms/Button';
import { FormTitle } from '@atoms/FormCard';
import { Page } from '@utilities/route';

const Done = () => (
  <>
    <FormTitle>회원가입 완료</FormTitle>
    <Description>회원가입이 정상적으로 완료되었습니다. 이제 로그인할 수 있습니다.</Description>
    <LinkButton href={Page.SIGN_IN} size="large" fullWidth>
      로그인하러 가기
    </LinkButton>
  </>
);

const Description = styled.p({
  margin: '0 0 2rem',
  lineHeight: 1.6,
  textAlign: 'center',
  wordBreak: 'keep-all',
});

export default Done;
