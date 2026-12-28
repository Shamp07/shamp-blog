import React, { CSSProperties } from 'react';
import RawButton, { ButtonProps } from '@mui/material/Button';
import styled from '@emotion/styled';

interface Props extends ButtonProps {
  onClick?(): void;
  customStyles?: CSSProperties;
}

const Button = ({ size, color, variant, onClick, customStyles, disabled, children }: Props) => (
  <Root customStyles={customStyles}>
    <RawButton size={size} color={color} variant={variant} disabled={disabled} onClick={onClick}>
      {children}
    </RawButton>
  </Root>
);

const Root = styled.div<{ customStyles?: CSSProperties }>(({ customStyles }) => ({
  '& + &': {
    marginLeft: '0.75rem',
  },
  '&&& .MuiButton-root': {
    ...commonButtonStyle,
    ...customStyles,
  },
}));

const commonButtonStyle = {
  boxShadow: 'none',
  fontFamily: 'inherit',
  letterSpacing: 'normal',
};

export const LoadingButton = styled(RawButton)({
  '&&&': {
    ...commonButtonStyle,
  },
});

export default Button;
