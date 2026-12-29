import styled from '@emotion/styled';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';

import dsPalette from '@constants/ds-palette';
import { Radius, Shadow } from '@constants/styles';

export const DropdownMenu = styled(Menu)({
  '& .MuiPaper-root': {
    marginTop: '.5rem',
    borderRadius: Radius.LARGE,
    boxShadow: Shadow.FLOATING,
    color: dsPalette.typePrimary.toString(),
  },

  '& .MuiMenu-list': {
    padding: '.5rem',
  },
});

export const DropdownMenuItem = styled(MenuItem)({
  '&&&': {
    minWidth: '10rem',
    minHeight: 0,
    padding: '.625rem .75rem',
    borderRadius: Radius.SMALL,
    fontFamily: 'inherit',
    fontSize: '1rem',
    lineHeight: 1.5,

    '&[data-danger="true"]': {
      color: dsPalette.themeDanger.toString(),
    },

    '&:hover, &.Mui-focusVisible': {
      background: dsPalette.surface.toString(),
    },
  },
});
