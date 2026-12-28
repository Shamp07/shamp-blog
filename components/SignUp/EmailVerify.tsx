import React, { ChangeEvent, CSSProperties, useEffect } from 'react';
import { observer, useLocalObservable } from 'mobx-react-lite';
import { useMutation } from 'react-query';
import axios, { AxiosError } from 'axios';

import TextField from '@atoms/TextField';
import styled from '@emotion/styled';
import Button from '@atoms/Button';
import * as T from '@types';
import { CircularProgress } from '@mui/material';

interface Props {
  email: string;
  next(): void;
}

const EmailVerify = ({ email, next }: Props) => {
  const form = useLocalObservable(() => ({
    values: {
      code: '',
    },
    error: false,
    errorMessage: '',
    onChange(event: ChangeEvent<HTMLInputElement>) {
      this.values.code = event.target.value;
    },
    setError(isError: boolean) {
      this.error = isError;
    },
    setErrorMessage(message: string) {
      this.errorMessage = message;
    },
  }));

  const sendMutation = useMutation(() => axios.post('/api/users/email-verifications', { email }));
  const verifyMutation = useMutation<void, AxiosError<T.VerifiactionErrorResponse>>(async () => {
    const { data } = await axios.post('/api/users/email-verifications/confirm', {
      email,
      code: Number(form.values.code),
    });
    return data;
  });

  useEffect(() => {
    sendMutation.mutate();
  }, []);

  useEffect(() => {
    if (
      verifyMutation.isError &&
      verifyMutation.error.response?.data.code === 'VERIFICATION_CODE_MISMATCH'
    ) {
      form.setErrorMessage('인증번호가 일치하지 않습니다. 다시 확인해 주세요.');
      form.setError(true);
    }

    if (verifyMutation.isSuccess) {
      next();
    }
  }, [verifyMutation.isSuccess, verifyMutation.isError, verifyMutation.error]);

  const onVerify = () => {
    verifyMutation.mutate();
  };

  const isAvailable = form.values.code.length === 6;

  if (sendMutation.isLoading) {
    return (
      <ProgressWrapper>
        <CircularProgress aria-label="Loading…" />
      </ProgressWrapper>
    );
  }

  return (
    <div>
      <Title>이메일 인증</Title>
      <Description>입력하신 이메일로 인증번호가 발송되었습니다.</Description>
      <Wrapper>
        <TextField
          label="인증번호"
          variant="standard"
          onChange={form.onChange}
          value={form.values.code}
          helperText={form.error ? form.errorMessage : '이메일로 발송된 인증번호를 입력해주세요.'}
          error={form.error}
          maxLength={6}
        />
      </Wrapper>
      <Button
        customStyles={signUpButtonStyles}
        variant="contained"
        disabled={!isAvailable}
        onClick={onVerify}
      >
        인증하기
      </Button>
    </div>
  );
};

const Title = styled.h1({
  marginBottom: '1rem',
  textAlign: 'center',
});

const Wrapper = styled.div({
  '& > div': {
    marginBottom: '20px',
  },
});

const Description = styled.div({
  fontSize: '.875rem',
  marginBottom: '20px',
});

const ProgressWrapper = styled.div({
  display: 'flex',
  justifyContent: 'center',
});

const signUpButtonStyles: CSSProperties = {
  width: '100%',
  fontSize: '.9rem',
  padding: '.9rem',
};

export default observer(EmailVerify);
