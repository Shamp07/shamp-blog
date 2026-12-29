import React, { useState } from 'react';
import styled from '@emotion/styled';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsis } from '@fortawesome/free-solid-svg-icons';

import Button from '@atoms/Button';
import { DropdownMenu, DropdownMenuItem } from '@atoms/DropdownMenu';
import dsPalette from '@constants/ds-palette';
import { MediaQuery } from '@constants/styles';
import * as T from '@types';

export interface AdminAction {
  label: string;
  isHidden?: boolean;
  isDanger?: boolean;
  isDisabled?: boolean;
  onClick(): void;
}

interface Props {
  actions: AdminAction[];
}

// 넓은 화면에서는 버튼을 늘어놓고, 좁은 화면에서는 메뉴 하나로 모은다.
const AdminActions = ({ actions }: Props) => {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);

  const visibleActions = actions.filter(({ isHidden }) => !isHidden);

  const buttons = visibleActions.map(({ label, isDanger, isDisabled, onClick }) => (
    <Button
      key={label}
      variant={isDanger ? 'dangerSoft' : 'secondary'}
      size="small"
      disabled={isDisabled}
      onClick={onClick}
    >
      {label}
    </Button>
  ));

  const menuItems = visibleActions.map(({ label, isDanger, isDisabled, onClick }) => (
    <DropdownMenuItem
      key={label}
      data-danger={isDanger}
      disabled={isDisabled}
      onClick={() => {
        setAnchor(null);
        onClick();
      }}
    >
      {label}
    </DropdownMenuItem>
  ));

  return (
    <Root>
      <Buttons>{buttons}</Buttons>
      <MenuButton
        type="button"
        aria-label="글 관리"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <FontAwesomeIcon icon={faEllipsis} />
      </MenuButton>
      <DropdownMenu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        transitionDuration={0}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {menuItems}
      </DropdownMenu>
    </Root>
  );
};

const Root = styled.div({
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: '.75rem',
});

const Buttons = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: '.5rem',

  [MediaQuery[T.Device.MOBILE]]: {
    display: 'none',
  },
});

const MenuButton = styled.button({
  display: 'none',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: '2rem',
  height: '2rem',
  padding: 0,
  border: 0,
  borderRadius: '50%',
  background: dsPalette.surface.toString(),
  color: dsPalette.typePrimary.toString(),
  fontSize: '1rem',
  cursor: 'pointer',

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
  },

  [MediaQuery[T.Device.MOBILE]]: {
    display: 'inline-flex',
  },
});

export default AdminActions;
