import React from 'react';

import Seo from '@components/Seo';
import SignInForm from '@components/SignIn';
import { Page } from '@utilities/route';

const SignInPage = () => (
  <>
    <Seo title="로그인" path={Page.SIGN_IN} noIndex />
    <SignInForm />
  </>
);

export default SignInPage;
