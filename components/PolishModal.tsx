import React, { FormEvent, useId, useState } from 'react';
import styled from '@emotion/styled';

import Button from '@atoms/Button';
import Modal from '@atoms/Modal';
import { MAX_INSTRUCTION_LENGTH } from '@constants/ai';
import dsPalette from '@constants/ds-palette';
import { Radius } from '@constants/styles';

interface Props {
  onSubmit(instruction: string): void;
  onClose(): void;
}

const PolishModal = ({ onSubmit, onClose }: Props) => {
  const id = useId();
  const [instruction, setInstruction] = useState('');

  const onSubmitForm = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(instruction.trim());
    onClose();
  };

  return (
    <Modal
      title="글을 다듬을까요?"
      description="맞춤법, 띄어쓰기, 가독성을 다듬은 글을 따로 만듭니다. 원문은 바뀌지 않습니다."
      onClose={onClose}
    >
      <form onSubmit={onSubmitForm}>
        <Label htmlFor={id}>추가 요청 (선택)</Label>
        <Textarea
          id={id}
          rows={4}
          value={instruction}
          maxLength={MAX_INSTRUCTION_LENGTH}
          placeholder="예: 문장을 더 짧게 끊어 줘. 반말은 그대로 둬."
          onChange={(event) => setInstruction(event.target.value)}
        />
        <Helper>코드, 이미지, 링크 주소는 요청해도 바뀌지 않습니다.</Helper>
        <Footer>
          <Button variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button type="submit">다듬기</Button>
        </Footer>
      </form>
    </Modal>
  );
};

const Label = styled.label({
  display: 'block',
  margin: '1.5rem 0 .5rem',
  fontSize: '.875rem',
  fontWeight: 700,
});

const Textarea = styled.textarea({
  display: 'block',
  boxSizing: 'border-box',
  width: '100%',
  padding: '.75rem 1rem',
  border: 0,
  borderRadius: Radius.SMALL,
  outline: 0,
  background: dsPalette.surface.toString(),
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: '1rem',
  lineHeight: 1.5,
  resize: 'vertical',

  '&::placeholder': {
    color: dsPalette.typeDisabled.toString(),
  },

  '&:focus': {
    background: dsPalette.themeWhite.toString(),
    boxShadow: `inset 0 0 0 2px ${dsPalette.themePrimary.toString()}`,
  },
});

const Helper = styled.p({
  margin: '.5rem 0 0',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.875rem',
  lineHeight: 1.5,
});

const Footer = styled.div({
  display: 'flex',
  gap: '.75rem',
  marginTop: '1.5rem',

  '& > button': {
    flex: '1 1 0%',
  },
});

export default PolishModal;
