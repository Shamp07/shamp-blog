import React from 'react';
import { observer, useLocalObservable } from 'mobx-react-lite';

import FormCard from '@atoms/FormCard';
import Form from './Form';
import EmailVerify from './EmailVerify';
import Done from './Done';

enum Page {
  FORM = 'form',
  EMAIL_VERIFY = 'email-verify',
  DONE = 'done',
}

const SignUp = () => {
  const page = useLocalObservable(() => ({
    current: Page.FORM,
    email: '',
    signUpToken: '',
    next() {
      this.current = (() => {
        switch (this.current) {
          case Page.FORM:
            return Page.EMAIL_VERIFY;
          case Page.EMAIL_VERIFY:
            return Page.DONE;
          default:
            return Page.FORM;
        }
      })();
    },
    setSignUp(email: string, signUpToken: string) {
      this.email = email;
      this.signUpToken = signUpToken;
    },
  }));

  const pages = {
    [Page.FORM]: <Form setSignUp={page.setSignUp} next={page.next} />,
    [Page.EMAIL_VERIFY]: (
      <EmailVerify email={page.email} signUpToken={page.signUpToken} next={page.next} />
    ),
    [Page.DONE]: <Done />,
  };

  return <FormCard>{pages[page.current]}</FormCard>;
};

export default observer(SignUp);
