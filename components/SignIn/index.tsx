import React, { ChangeEvent, KeyboardEvent } from 'react';
import Link from 'next/link';
import { observer, useLocalObservable } from 'mobx-react-lite';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import styled from '@emotion/styled';
import { useRouter } from 'next/router';
import axios, { AxiosError } from 'axios';

import dsPalette from '@constants/ds-palette';
import { LoadingButton } from '@atoms/Button';
import TextField from '@atoms/TextField';
import { MediaQuery } from '@constants/styles';
import * as T from '@types';
import { Page } from '@utilities/route';

const DEFAULT_ERROR_MESSAGE = '로그인하지 못했습니다. 잠시 후 다시 시도해 주세요.';

const ERROR_MESSAGES: Partial<Record<T.SignInErrorResponse['code'], string>> = {
  INVALID_CREDENTIALS: '이메일이 존재하지 않거나 비밀번호가 일치하지 않습니다. 다시 시도해주세요.',
  EMAIL_NOT_VERIFIED:
    '이메일 인증이 끝나지 않은 계정입니다. 같은 이메일로 다시 가입해 인증을 완료해 주세요.',
  ACCOUNT_DELETED: '탈퇴한 계정입니다.',
};

const SignIn = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useLocalObservable(() => ({
    values: {
      email: '',
      password: '',
    },
    autoSignIn: false,
    errorMessage: '',
    onChange(event: ChangeEvent<HTMLInputElement>) {
      this.values = {
        ...this.values,
        [event.target.name]: event.target.value,
      };
    },
    onChangeAutoSignIn() {
      this.autoSignIn = !this.autoSignIn;
    },
    setErrorMessage(message: string) {
      this.errorMessage = message;
    },
  }));

  const mutation = useMutation<
    void,
    AxiosError<T.SignInErrorResponse>,
    { email: string; password: string }
  >({
    mutationFn: async (signInForm) => {
      const { data } = await axios.post('/api/users/sign-in', signInForm);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      router.push(Page.HOME);
    },
    onError: (error) => {
      const code = error.response?.data?.code;
      form.setErrorMessage((code && ERROR_MESSAGES[code]) ?? DEFAULT_ERROR_MESSAGE);
    },
  });

  const isAvailable = form.values.email.trim() && form.values.password.trim();

  const onSignIn = () => {
    if (isAvailable) mutation.mutate(form.values);
  };

  const onEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') onSignIn();
  };

  const errorMessage = form.errorMessage ? (
    <ErrorDescription>{form.errorMessage}</ErrorDescription>
  ) : null;

  return (
    <Root>
      <Inner>
        <Title>로그인</Title>
        <Wrapper>
          <TextField
            label="이메일 주소"
            variant="standard"
            name="email"
            onChange={form.onChange}
            value={form.values.email}
            error={Boolean(form.errorMessage)}
            onKeyPress={onEnter}
          />
          <TextField
            type="password"
            label="비밀번호"
            variant="standard"
            name="password"
            onChange={form.onChange}
            value={form.values.password}
            error={Boolean(form.errorMessage)}
            onKeyPress={onEnter}
          />
        </Wrapper>
        {errorMessage}
        <SignInButton
          variant="contained"
          loading={mutation.isPending}
          disabled={!isAvailable}
          onClick={onSignIn}
        >
          로그인
        </SignInButton>
        <SignUp href={Page.SIGN_UP}>회원가입</SignUp>
      </Inner>
    </Root>
  );
};

const Root = styled.div({
  display: 'flex',
  width: '450px',
  marginTop: '3.5rem',
  flexDirection: 'column',
  borderRadius: '1rem',
  background: dsPalette.themeWhite.toString(),
  boxShadow: 'rgb(0 0 0 / 4%) 0 4px 16px 0',

  [MediaQuery[T.Device.TABLET]]: {
    marginTop: '1rem',
    width: '100%',
  },
});

const Inner = styled.div({
  padding: '3rem',

  [MediaQuery[T.Device.TABLET]]: {
    padding: '2rem',
  },
});

const Title = styled.h1({
  marginBottom: '1rem',
  textAlign: 'center',
});

const Wrapper = styled.div({
  '& > div': {
    marginBottom: '20px',
  },
});

const SignInButton = styled(LoadingButton)({
  width: '100%',
  fontSize: '.9rem',
  '&&&': {
    padding: '.9rem',
  },
});

const SignLink = styled(Link)({
  textDecorationLine: 'none',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.875rem',
  '&:hover': {
    textDecorationLine: 'underline',
  },
});

const SignUp = styled(SignLink)({
  display: 'block',
  width: '100%',
  textAlign: 'center',
  marginTop: '2rem',
});

const ErrorDescription = styled.div({
  color: dsPalette.themeError.toString(),
  lineHeight: 1.5,
  fontSize: '.8rem',
  marginBottom: '1rem',
  wordBreak: 'keep-all',
});

export default observer(SignIn);
