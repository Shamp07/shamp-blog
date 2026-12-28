import React, { ChangeEvent, CSSProperties } from 'react';
import { observer, useLocalObservable } from 'mobx-react-lite';
import styled from '@emotion/styled';
import { useMutation } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';

import dsPalette from '@constants/ds-palette';
import TextField from '@atoms/TextField';
import Button from '@atoms/Button';
import { emailValidator, passwordValidator } from '@utilities/validators';
import * as T from '@types';

enum RegisterForm {
  EMAIL = 'EMAIL',
  USERNAME = 'USERNAME',
  PASSWORD = 'PASSWORD',
  PASSWORD_CHECK = 'PASSWORD_CHECK',
}

interface RegisterFormError {
  isError: boolean;
  message?: string;
}

const INITIAL_ERRORS: Record<RegisterForm, RegisterFormError> = {
  [RegisterForm.EMAIL]: { isError: false },
  [RegisterForm.USERNAME]: { isError: false },
  [RegisterForm.PASSWORD]: { isError: false },
  [RegisterForm.PASSWORD_CHECK]: { isError: false },
};

interface Props {
  setSignUp(email: string, signUpToken: string): void;
  next(): void;
}

const Form = ({ setSignUp, next }: Props) => {
  const form = useLocalObservable(() => ({
    values: {
      email: '',
      name: '',
      password: '',
      passwordCheck: '',
    },
    errors: INITIAL_ERRORS,
    onChange(event: ChangeEvent<HTMLInputElement>) {
      this.values = {
        ...this.values,
        [event.target.name]: event.target.value,
      };
    },
    onValidation() {
      const { email, name, password, passwordCheck } = this.values;

      this.errors = INITIAL_ERRORS;

      if (!emailValidator(email)) {
        this.errors[RegisterForm.EMAIL] = {
          isError: true,
          message: '이메일 형식이 올바르지 않습니다. 다시 입력해주세요.',
        };
        return false;
      }

      if (!name.trim()) {
        this.errors[RegisterForm.USERNAME] = {
          isError: true,
          message: '이름을 다시 입력해주세요.',
        };
        return false;
      }

      const message = passwordValidator(password, passwordCheck);
      if (message) {
        this.errors[RegisterForm.PASSWORD] = {
          isError: true,
          message,
        };
        return false;
      }

      return true;
    },
    setEmailDuplicateError() {
      this.errors[RegisterForm.EMAIL] = {
        isError: true,
        message: '이미 사용중이거나 탈퇴한 아이디입니다.',
      };
    },
  }));

  const mutation = useMutation<T.SignUpResponse, AxiosError<T.SignUpErrorResponse>, void>({
    mutationFn: async () => {
      const { data } = await axios.post('/api/users', form.values);
      return data;
    },
    onSuccess: ({ signUpToken }) => {
      setSignUp(form.values.email, signUpToken);
      next();
    },
    onError: (error) => {
      if (error.response?.data.code === 'EMAIL_DUPLICATED') form.setEmailDuplicateError();
    },
  });

  const onSignUp = () => {
    if (!form.onValidation()) return;

    mutation.mutate();
  };

  const isAvailable = Object.values(form.values).every((str) => str.trim()) && !mutation.isPending;

  return (
    <div>
      <Title>회원가입</Title>
      <Wrapper>
        <TextField
          label="이메일 주소"
          variant="standard"
          name="email"
          onChange={form.onChange}
          value={form.values.email}
          helperText={form.errors[RegisterForm.EMAIL].message}
          description="회원가입을 위해서 해당 이메일을 통해 인증이 필요합니다."
          error={form.errors[RegisterForm.EMAIL].isError}
        />
        <TextField
          label="이름"
          variant="standard"
          name="name"
          onChange={form.onChange}
          value={form.values.name}
          error={form.errors[RegisterForm.USERNAME].isError}
        />
        <TextField
          type="password"
          label="비밀번호"
          variant="standard"
          name="password"
          onChange={form.onChange}
          value={form.values.password}
          error={form.errors[RegisterForm.PASSWORD].isError}
        />
        <TextField
          type="password"
          label="비밀번호 확인"
          variant="standard"
          name="passwordCheck"
          onChange={form.onChange}
          value={form.values.passwordCheck}
          helperText={form.errors[RegisterForm.PASSWORD].message}
          error={form.errors[RegisterForm.PASSWORD].isError}
          description="8~20자 영문 대 소문자, 숫자, 특수문자를 사용해주세요."
        />
      </Wrapper>
      <Notice>
        <ul>
          <li>비밀번호는 단방향 암호화되어 블로그 주인조차 알 방법이 없습니다.</li>
          <li>
            블로그는{' '}
            <GithubLink href="https://github.com/Shamp07/shamp-blog" target="_blank">
              오픈 소스
            </GithubLink>
            로 공개되어있습니다.
          </li>
        </ul>
      </Notice>
      <Button
        customStyles={signUpButtonStyles}
        variant="contained"
        disabled={!isAvailable}
        onClick={onSignUp}
      >
        회원가입
      </Button>
    </div>
  );
};

const GithubLink = styled.a({
  color: dsPalette.themePrimary.toString(),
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

const signUpButtonStyles: CSSProperties = {
  width: '100%',
  fontSize: '.9rem',
  padding: '.9rem',
};

const Notice = styled.div({
  color: dsPalette.typeSecond.toString(),
  backgroundColor: dsPalette.themeBackground.toString(),
  lineHeight: 1.5,
  fontSize: '.75rem',
  padding: '1rem 1rem 1rem 2rem',
  marginBottom: '1rem',
  borderRadius: '.25rem',
});

export default observer(Form);
