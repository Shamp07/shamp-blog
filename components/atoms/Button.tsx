import React, { ButtonHTMLAttributes } from 'react';
import Link from 'next/link';
import styled from '@emotion/styled';
import type { CSSObject } from '@emotion/react';
import CircularProgress from '@mui/material/CircularProgress';

import dsPalette from '@constants/ds-palette';

type Variant = 'primary' | 'secondary' | 'danger' | 'dangerSoft';
type Size = 'small' | 'medium' | 'large';

interface StyleProps {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

const VARIANTS: Record<Variant, Record<'color' | 'background' | 'hover', string>> = {
  primary: {
    color: dsPalette.typeWhite.toString(),
    background: dsPalette.themePrimary.toString(),
    hover: dsPalette.themePrimary.darken(0.12).toString(),
  },
  secondary: {
    color: dsPalette.typePrimary.toString(),
    background: dsPalette.surface.toString(),
    hover: dsPalette.surface.darken(0.05).toString(),
  },
  danger: {
    color: dsPalette.typeWhite.toString(),
    background: dsPalette.themeDanger.toString(),
    hover: dsPalette.themeDanger.darken(0.12).toString(),
  },
  // 되돌릴 수 없는 동작으로 들어가는 버튼. 실제로 실행하는 버튼(danger)보다 약하게 보인다.
  dangerSoft: {
    color: dsPalette.themeDanger.toString(),
    background: dsPalette.surface.toString(),
    hover: dsPalette.themeDangerSoft.toString(),
  },
};

const SIZES: Record<Size, CSSObject> = {
  small: { height: '2rem', padding: '0 .875rem', fontSize: '.875rem' },
  medium: { height: '2.5rem', padding: '0 1.25rem', fontSize: '1rem' },
  large: { height: '3rem', padding: '0 1.5rem', fontSize: '1rem' },
};

const getStyle = ({
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
}: StyleProps): CSSObject => {
  const { color, background, hover } = VARIANTS[variant];

  return {
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    width: fullWidth ? '100%' : undefined,
    border: 0,
    borderRadius: '1.5rem',
    background,
    color,
    fontFamily: 'inherit',
    fontWeight: 700,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'background .125s ease-in 0s',
    ...SIZES[size],

    '&:hover': {
      background: hover,
    },

    '&:focus-visible': {
      outline: `2px solid ${dsPalette.themePrimary.toString()}`,
      outlineOffset: '2px',
    },

    '&:disabled': {
      background: dsPalette.surface.toString(),
      color: dsPalette.typeDisabled.toString(),
      cursor: 'default',
    },
  };
};

const options = {
  shouldForwardProp: (prop: string) => !['variant', 'size', 'fullWidth'].includes(prop),
};

const Root = styled('button', options)<StyleProps>(getStyle);

export const LinkButton = styled(Link, options)<StyleProps>(getStyle);

interface Props extends StyleProps, ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

const Button = ({ loading = false, disabled, children, ...props }: Props) => (
  <Root type="button" {...props} disabled={disabled || loading} aria-busy={loading}>
    {loading ? <CircularProgress size="1.25rem" color="inherit" aria-label="처리 중" /> : children}
  </Root>
);

export default Button;
