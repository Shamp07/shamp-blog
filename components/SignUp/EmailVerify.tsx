import React, { ChangeEvent, CSSProperties, useEffect } from 'react';
import { observer, useLocalObservable } from 'mobx-react-lite';
import { useMutation } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';

import TextField from '@atoms/TextField';
import styled from '@emotion/styled';
import Button from '@atoms/Button';
import dsPalette from '@constants/ds-palette';
import * as T from '@types';
import CircularProgress from '@mui/material/CircularProgress';

const SEND_ERROR_MESSAGES: Partial<Record<T.SendVerificationErrorResponse['code'], string>> = {
  VERIFICATION_RESEND_COOLDOWN:
    '방금 인증번호를 보냈습니다. 메일이 오지 않았다면 1분 뒤에 재전송해 주세요.',
  VERIFICATION_SEND_LIMIT_EXCEEDED:
    '하루에 보낼 수 있는 인증번호를 모두 사용했습니다. 내일 다시 시도해 주세요.',
  EMAIL_ALREADY_VERIFIED: '이미 인증이 완료된 계정입니다. 로그인해 주세요.',
};

const VERIFY_ERROR_MESSAGES: Partial<Record<T.VerificationErrorResponse['code'], string>> = {
  VERIFICATION_CODE_MISMATCH: '인증번호가 일치하지 않습니다. 다시 확인해 주세요.',
  VERIFICATION_CODE_EXPIRED: '인증번호가 만료되었습니다. 재전송해 주세요.',
  VERIFICATION_ATTEMPTS_EXCEEDED: '인증번호를 5번 잘못 입력했습니다. 재전송해 주세요.',
  SIGN_UP_REPLACED:
    '같은 이메일로 다시 가입한 기록이 있습니다. 새로고침한 뒤 처음부터 다시 가입해 주세요.',
  EMAIL_ALREADY_VERIFIED: '이미 인증이 완료된 계정입니다. 로그인해 주세요.',
};

interface Props {
  email: string;
  signUpToken: string;
  next(): void;
}

const EmailVerify = ({ email, signUpToken, next }: Props) => {
  const form = useLocalObservable(() => ({
    values: {
      code: '',
    },
    errorMessage: '',
    onChange(event: ChangeEvent<HTMLInputElement>) {
      this.values.code = event.target.value;
    },
    setErrorMessage(message: string) {
      this.errorMessage = message;
    },
    reset() {
      this.values.code = '';
      this.errorMessage = '';
    },
  }));

  const { mutate: sendCode, isPending: isSending } = useMutation<
    void,
    AxiosError<T.SendVerificationErrorResponse>,
    string
  >({
    mutationFn: async (address) => {
      await axios.post('/api/users/email-verifications', { email: address });
    },
    onSuccess: form.reset,
    onError: (error) => {
      const code = error.response?.data.code;
      form.setErrorMessage(
        (code && SEND_ERROR_MESSAGES[code]) ??
          '인증번호를 보내지 못했습니다. 잠시 후 재전송해 주세요.',
      );
    },
  });
  const verifyMutation = useMutation<void, AxiosError<T.VerificationErrorResponse>>({
    mutationFn: async () => {
      const { data } = await axios.post('/api/users/email-verifications/confirm', {
        email,
        code: form.values.code,
        signUpToken,
      });
      return data;
    },
    onSuccess: next,
    onError: (error) => {
      const code = error.response?.data.code;
      form.setErrorMessage(
        (code && VERIFY_ERROR_MESSAGES[code]) ?? '인증하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      );
    },
  });

  useEffect(() => {
    sendCode(email);
  }, [sendCode, email]);

  const isAvailable = /^\d{6}$/.test(form.values.code) && !verifyMutation.isPending;

  const onVerify = () => {
    if (isAvailable) verifyMutation.mutate();
  };

  const onResend = () => {
    sendCode(email);
  };

  if (isSending) {
    return (
      <ProgressWrapper>
        <CircularProgress aria-label="Loading…" />
      </ProgressWrapper>
    );
  }

  return (
    <div>
      <Title>이메일 인증</Title>
      <Description>이메일로 발송된 인증번호를 10분 안에 입력해주세요.</Description>
      <Wrapper>
        <TextField
          label="인증번호"
          variant="standard"
          onChange={form.onChange}
          value={form.values.code}
          helperText={form.errorMessage || '이메일로 발송된 인증번호를 입력해주세요.'}
          error={Boolean(form.errorMessage)}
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
      <ResendButton type="button" onClick={onResend} disabled={verifyMutation.isPending}>
        인증번호 재전송
      </ResendButton>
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

const ResendButton = styled.button({
  display: 'block',
  margin: '2rem auto 0',
  padding: 0,
  border: 0,
  background: 'none',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.875rem',
  cursor: 'pointer',
  '&:hover': {
    textDecorationLine: 'underline',
  },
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
