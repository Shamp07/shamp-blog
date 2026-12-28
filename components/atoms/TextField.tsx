import React, { ChangeEvent, CSSProperties, KeyboardEvent, useId } from 'react';
import styled from '@emotion/styled';

import dsPalette from '@constants/ds-palette';
import { Radius } from '@constants/styles';

interface Props {
  type?: 'text' | 'password';
  label?: string;
  name?: string;
  value: string;
  placeholder?: string;
  maxLength?: number;
  description?: string;
  helperText?: string;
  error?: boolean;
  borderless?: boolean;
  customStyles?: CSSProperties;
  onChange(event: ChangeEvent<HTMLInputElement>): void;
  onKeyPress?(event: KeyboardEvent<HTMLInputElement>): void;
}

const TextField = ({
  type = 'text',
  label,
  description,
  helperText,
  error = false,
  borderless = false,
  customStyles,
  placeholder,
  ...props
}: Props) => {
  const id = useId();
  const helperId = `${id}-helper`;
  const descriptionId = `${id}-description`;
  const describedBy = [helperText && helperId, description && descriptionId]
    .filter(Boolean)
    .join(' ');

  const Field = borderless ? PlainInput : Input;

  return (
    <Root>
      {label && <Label htmlFor={id}>{label}</Label>}
      <Field
        {...props}
        id={id}
        type={type}
        placeholder={placeholder}
        aria-label={label ? undefined : placeholder}
        aria-invalid={error}
        aria-describedby={describedBy || undefined}
        style={customStyles}
      />
      {helperText && (
        <Helper id={helperId} data-error={error}>
          {helperText}
        </Helper>
      )}
      {description && <Helper id={descriptionId}>{description}</Helper>}
    </Root>
  );
};

const Root = styled.div({
  minWidth: 0,
});

const Label = styled.label({
  display: 'block',
  marginBottom: '.5rem',
  fontSize: '.875rem',
  fontWeight: 700,
});

const PlainInput = styled.input({
  boxSizing: 'border-box',
  width: '100%',
  padding: 0,
  border: 0,
  outline: 0,
  background: 'transparent',
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: '1rem',

  '&::placeholder': {
    color: dsPalette.typeDisabled.toString(),
  },
});

const Input = styled(PlainInput)({
  height: '3rem',
  padding: '0 1rem',
  borderRadius: Radius.SMALL,
  background: dsPalette.surface.toString(),
  transition: 'background .125s ease-in 0s, box-shadow .125s ease-in 0s',

  '&:focus': {
    background: dsPalette.themeWhite.toString(),
    boxShadow: `inset 0 0 0 2px ${dsPalette.themePrimary.toString()}`,
  },

  '&[aria-invalid="true"]': {
    boxShadow: `inset 0 0 0 2px ${dsPalette.themeDanger.toString()}`,
  },
});

const Helper = styled.div({
  marginTop: '.5rem',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.8125rem',
  lineHeight: 1.5,
  wordBreak: 'keep-all',

  '&[data-error="true"]': {
    color: dsPalette.themeDanger.toString(),
  },
});

export default TextField;
