import React, { useState } from 'react';
import styled from '@emotion/styled';
import Divider from '@mui/material/Divider';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsis } from '@fortawesome/free-solid-svg-icons';

import { DropdownMenu, DropdownMenuItem } from '@atoms/DropdownMenu';
import dsPalette from '@constants/ds-palette';

interface Props {
  canPolish: boolean;
  canCompare: boolean;
  canRemoveAi: boolean;
  onEdit(): void;
  onPolish(): void;
  onCompare(): void;
  onRemoveAi(): void;
  onDelete(): void;
}

const AdminMenu = ({
  canPolish,
  canCompare,
  canRemoveAi,
  onEdit,
  onPolish,
  onCompare,
  onRemoveAi,
  onDelete,
}: Props) => {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);

  const select = (action: () => void) => () => {
    setAnchor(null);
    action();
  };

  return (
    <>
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
        <DropdownMenuItem onClick={select(onEdit)}>수정</DropdownMenuItem>
        {canPolish && <DropdownMenuItem onClick={select(onPolish)}>글 다듬기</DropdownMenuItem>}
        {canCompare && (
          <DropdownMenuItem onClick={select(onCompare)}>다듬은 글 비교</DropdownMenuItem>
        )}
        {canRemoveAi && (
          <DropdownMenuItem onClick={select(onRemoveAi)}>다듬은 글 삭제</DropdownMenuItem>
        )}
        <Divider />
        <DropdownMenuItem data-danger onClick={select(onDelete)}>
          글 삭제
        </DropdownMenuItem>
      </DropdownMenu>
    </>
  );
};

const MenuButton = styled.button({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: '2rem',
  height: '2rem',
  padding: 0,
  border: 0,
  borderRadius: '50%',
  background: 'transparent',
  color: dsPalette.typeSecond.toString(),
  fontSize: '1.125rem',
  cursor: 'pointer',
  transition: 'background .125s ease-in 0s',

  '&:hover, &[aria-expanded="true"]': {
    background: dsPalette.surface.toString(),
  },

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
  },
});

export default AdminMenu;
