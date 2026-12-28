import styled from '@emotion/styled';

import dsPalette from '@constants/ds-palette';
import { MediaQuery, Radius, Shadow } from '@constants/styles';
import * as T from '@types';

const FormCard = styled.div({
  boxSizing: 'border-box',
  width: '450px',
  maxWidth: 'calc(100% - 2rem)',
  height: 'fit-content',
  margin: '3.5rem 0',
  padding: '3rem',
  borderRadius: Radius.LARGE,
  background: dsPalette.themeWhite.toString(),
  boxShadow: Shadow.CARD,

  [MediaQuery[T.Device.TABLET]]: {
    margin: '1rem 0',
  },

  [MediaQuery[T.Device.MOBILE]]: {
    padding: '2rem 1.5rem',
  },
});

export const FormTitle = styled.h1({
  marginBottom: '2rem',
  fontSize: '1.75rem',
  fontWeight: 800,
  lineHeight: 1.5,
  textAlign: 'center',
});

export const FormFields = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.25rem',
  marginBottom: '1.5rem',
});

export default FormCard;
