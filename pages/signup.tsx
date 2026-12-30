import React from 'react';

import Seo from '@components/Seo';
import SignUp from '@components/SignUp';
import { Page } from '@utilities/route';

const SignUpPage = () => (
  <>
    <Seo title="회원가입" path={Page.SIGN_UP} noIndex />
    <SignUp />
  </>
);

export default SignUpPage;
