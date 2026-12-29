import React, { MouseEvent } from 'react';
import { useRouter } from 'next/router';
import { observer, useLocalObservable } from 'mobx-react-lite';
import MenuItem from '@mui/material/MenuItem';
import styled from '@emotion/styled';
import Menu from '@mui/material/Menu';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faChevronDown } from '@fortawesome/free-solid-svg-icons';

import stores from '@stores';
import dsPalette from '@constants/ds-palette';
import { Radius, Shadow } from '@constants/styles';
import { Page } from '@utilities/route';
import { useAuth } from '@hooks/auth';
import { useCleanUpImages } from '@hooks/image';
import { usePreferAi } from '@hooks/preference';
import { useSignOut } from '@hooks/user';
import * as T from '@types';

interface MenuObservable {
  element: HTMLButtonElement | null;
  open(event: MouseEvent<HTMLButtonElement>): void;
  close(): void;
}

const Profile = () => {
  const router = useRouter();
  const { utilStore } = stores();

  const { data: userData } = useAuth();

  const menu = useLocalObservable<MenuObservable>(() => ({
    element: null,
    open(event: MouseEvent<HTMLButtonElement>) {
      this.element = event.currentTarget;
    },
    close() {
      this.element = null;
    },
  }));

  const { preferAi, setPreferAi } = usePreferAi();
  const signOutMutation = useSignOut();
  const cleanUpImagesMutation = useCleanUpImages();

  if (!userData) return null;

  const onSignOut = () => {
    signOutMutation.mutate();
    utilStore.closeHeaderMenu();
  };

  const onDraftPost = () => {
    menu.close();
    router.push(Page.DRAFTS);
  };

  const onCleanUpImages = () => {
    menu.close();
    utilStore.openPopup({
      type: T.PopupType.CONFIRM,
      title: '안 쓰는 이미지를 지울까요?',
      description:
        '발행한 글과 임시 글에 없는 이미지를 모두 지우며, 되돌릴 수 없습니다. 작성 중인 글이 있다면 먼저 저장해 주세요. 저장하지 않은 이미지도 지워집니다.',
      confirmText: '모두 지우기',
      isDanger: true,
      callback: () => cleanUpImagesMutation.mutate(),
    });
  };

  const isAdmin = userData.role === T.USER_ROLE.ADMIN;

  const draftPostItem = isAdmin ? (
    <ProfileMenuItem onClick={onDraftPost}>임시 글</ProfileMenuItem>
  ) : null;

  const cleanUpImagesItem = isAdmin ? (
    <ProfileMenuItem onClick={onCleanUpImages} disabled={cleanUpImagesMutation.isPending}>
      {cleanUpImagesMutation.isPending ? '이미지 정리 중...' : '이미지 정리하기'}
    </ProfileMenuItem>
  ) : null;

  return (
    <>
      <ProfileButton
        type="button"
        aria-label="내 메뉴"
        aria-haspopup="menu"
        aria-expanded={Boolean(menu.element)}
        onClick={menu.open}
      >
        <AvatarIcon>{userData.name.substring(0, 1)}</AvatarIcon>
        <ArrowIcon icon={faChevronDown} widthAuto />
      </ProfileButton>
      <ProfileMenu
        anchorEl={menu.element}
        open={Boolean(menu.element)}
        onClose={menu.close}
        transitionDuration={0}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {draftPostItem}
        {cleanUpImagesItem}
        <ProfileMenuItem
          role="menuitemcheckbox"
          aria-checked={preferAi}
          onClick={() => setPreferAi(!preferAi)}
        >
          AI 글 먼저 보기
          <CheckIcon icon={faCheck} data-checked={preferAi} />
        </ProfileMenuItem>
        <ProfileMenuItem onClick={onSignOut}>로그아웃</ProfileMenuItem>
      </ProfileMenu>
    </>
  );
};

const ProfileButton = styled.button({
  display: 'flex',
  alignItems: 'center',
  gap: '.5rem',
  padding: '.25rem .75rem .25rem .25rem',
  border: 0,
  borderRadius: '1.5rem',
  background: 'transparent',
  fontFamily: 'inherit',
  cursor: 'pointer',
  transition: 'background .125s ease-in 0s',

  '&:hover, &[aria-expanded="true"]': {
    background: dsPalette.surface.toString(),
  },

  '&:focus-visible': {
    outline: `2px solid ${dsPalette.themePrimary.toString()}`,
  },
});

const AvatarIcon = styled.span({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '2rem',
  height: '2rem',
  borderRadius: '50%',
  background: dsPalette.themePrimarySoft.toString(),
  color: dsPalette.themePrimary.toString(),
  fontSize: '1rem',
  fontWeight: 700,
});

const ArrowIcon = styled(FontAwesomeIcon)({
  color: dsPalette.typeSecond.toString(),
  fontSize: '.75rem',
});

const CheckIcon = styled(FontAwesomeIcon)({
  marginLeft: 'auto',
  paddingLeft: '1rem',
  color: dsPalette.themePrimary.toString(),
  fontSize: '.875rem',

  '&[data-checked="false"]': {
    visibility: 'hidden',
  },
});

const ProfileMenu = styled(Menu)({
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

const ProfileMenuItem = styled(MenuItem)({
  '&&&': {
    minWidth: '10rem',
    minHeight: 0,
    padding: '.625rem .75rem',
    borderRadius: Radius.SMALL,
    fontFamily: 'inherit',
    fontSize: '1rem',
    lineHeight: 1.5,

    '&:hover, &.Mui-focusVisible': {
      background: dsPalette.surface.toString(),
    },
  },
});

export default observer(Profile);
