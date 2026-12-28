import React from 'react';

import { LinkButton } from '@atoms/Button';
import { Page } from '@utilities/route';

const Unauthed = () => (
  <LinkButton href={Page.SIGN_IN} size="small">
    로그인
  </LinkButton>
);

export default Unauthed;
