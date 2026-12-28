import React, { ChangeEvent, CSSProperties, KeyboardEvent, MouseEvent, useState } from 'react';
import { useRouter } from 'next/router';
import { observer } from 'mobx-react-lite';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';
import styled from '@emotion/styled';

import Button from '@atoms/Button';
import TextField from '@atoms/TextField';
import dsPalette from '@constants/ds-palette';
import { Page } from '@utilities/route';
import * as T from '@types';
import stores from '@stores';
import { POST_LIST_KEY, usePostForEdit } from '@hooks/post';
import Editor from './Editor';

interface WriteMutationVariables extends Pick<T.Post, 'title' | 'content' | 'tags'> {
  id?: T.Post['id'];
  isDraft: boolean;
}

interface Props {
  title: string;
  tag: string;
  tags: string[];
  content: string | null;
  onChange(event: ChangeEvent<HTMLInputElement>): void;
  onChangeContent(value: string): void;
  onKeyPress(event: KeyboardEvent<HTMLInputElement>): void;
  onDelete(event: MouseEvent<HTMLElement>): void;
}

const PostWriter = ({
  title,
  tag,
  tags,
  content,
  onChange,
  onChangeContent,
  onDelete,
  onKeyPress,
}: Props) => {
  const router = useRouter();
  const { utilStore } = stores();
  const queryClient = useQueryClient();

  const { data: postData } = usePostForEdit();
  const isEdit = router.query.id && typeof router.query.id === 'string';
  const wasDraft = postData?.postStatus === T.POST_STATUS.DRAFT;
  const wasPublished = postData?.postStatus === T.POST_STATUS.PUBLISHED;

  const [errorMessage, setErrorMessage] = useState('');

  const moveToHome = () => router.push(Page.HOME);
  const moveToDrafts = () => router.push(Page.DRAFTS);

  // 목록으로 돌아갔을 때 바뀌기 전 목록이 보이지 않게 한다.
  const clearPostList = () => queryClient.removeQueries({ queryKey: [POST_LIST_KEY] });

  const onSaveError = ({ response }: AxiosError) =>
    setErrorMessage(
      response?.status === 401
        ? '로그인이 만료되었습니다. 새 탭에서 로그인한 뒤 다시 저장해 주세요.'
        : '글을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.',
    );

  const mutation = useMutation<void, AxiosError, WriteMutationVariables>({
    mutationFn: (data) => axios.post('/api/posts', data),
    onSuccess: (_, { isDraft }) => {
      clearPostList();

      return isDraft ? moveToDrafts() : moveToHome();
    },
    onError: onSaveError,
  });
  const putMutation = useMutation<void, AxiosError, WriteMutationVariables>({
    mutationFn: (data) => axios.put('/api/posts', data),
    onSuccess: (_, { id, isDraft }) => {
      queryClient.invalidateQueries({ queryKey: ['posts', id] });
      clearPostList();

      return isDraft ? moveToDrafts() : moveToHome();
    },
    onError: onSaveError,
  });
  const deleteMutation = useMutation<void, AxiosError, T.Post['id']>({
    mutationFn: (id) => axios.delete('/api/posts', { params: { id } }),
    onSuccess: () => {
      clearPostList();

      return moveToDrafts();
    },
    onError: () => setErrorMessage('글을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.'),
  });

  const checkForm = () => {
    const isValid = Boolean(title.trim() && tags.length && content?.trim());
    setErrorMessage(isValid ? '' : '제목, 태그, 본문을 모두 입력해 주세요.');

    return isValid;
  };

  const addPost = (isDraft: boolean) => {
    if (content === null) return;

    const data = {
      title,
      content,
      isDraft,
      tags,
    };

    if (router.query.id && typeof router.query.id === 'string') {
      const { id } = router.query;
      putMutation.mutate({ id, ...data });
    } else {
      mutation.mutate(data);
    }
  };

  const onAddPost = () => {
    if (checkForm()) addPost(false);
  };

  const onAddDraftPost = () => {
    if (!checkForm()) return;

    if (!wasPublished) {
      addPost(true);
      return;
    }

    utilStore.openPopup({
      type: T.PopupType.CONFIRM,
      title: '발행한 글을 숨길까요?',
      description:
        '임시 저장하면 이 글이 블로그에서 보이지 않습니다. 임시 글에서 다시 발행할 수 있습니다.',
      confirmText: '임시 저장',
      callback: () => addPost(true),
    });
  };

  const onDeleteDraftPost = () => {
    const { id } = router.query;
    if (typeof id !== 'string') return;

    utilStore.openPopup({
      type: T.PopupType.CONFIRM,
      title: '글을 삭제할까요?',
      description: '삭제한 글은 블로그에서 다시 볼 수 없습니다.',
      confirmText: '삭제',
      isDanger: true,
      callback: () => deleteMutation.mutate(id),
    });
  };

  const isPending = [mutation, putMutation, deleteMutation].some((item) => item.isPending);

  const deleteButton = isEdit ? (
    <Button
      size="small"
      variant="outlined"
      customStyles={buttonStyles}
      onClick={onDeleteDraftPost}
      disabled={isPending}
      color="error"
    >
      삭제
    </Button>
  ) : null;

  return (
    <Root>
      <WriteForm>
        <TextField
          variant="outlined"
          name="title"
          placeholder="제목을 입력하세요"
          value={title}
          onChange={onChange}
          customStyles={titleInputStyles}
          borderless
        />
        <TagForm>
          <TagWrapper>
            {tags.map((value) => (
              <Tag key={value} onClick={onDelete}>
                {value}
              </Tag>
            ))}
            <TextField
              variant="outlined"
              name="tag"
              placeholder="태그를 입력하세요"
              value={tag}
              onKeyPress={onKeyPress}
              onChange={onChange}
              customStyles={inputStyles}
              borderless
            />
          </TagWrapper>
        </TagForm>
        {content !== null && (
          <Editor content={content} onChange={onChangeContent} onError={setErrorMessage} />
        )}
      </WriteForm>
      <WriteFooter>
        <Button size="small" variant="outlined" customStyles={buttonStyles} onClick={moveToHome}>
          나가기
        </Button>
        {errorMessage && <ErrorMessage role="alert">{errorMessage}</ErrorMessage>}
        <ButtonWrapper>
          {deleteButton}
          <Button
            size="small"
            variant="outlined"
            customStyles={buttonStyles}
            onClick={onAddDraftPost}
            disabled={isPending}
          >
            임시 저장
          </Button>
          <Button
            color="primary"
            size="small"
            variant="contained"
            customStyles={buttonStyles}
            onClick={onAddPost}
            disabled={isPending}
          >
            {isEdit && !wasDraft ? '수정' : '발행'}
          </Button>
        </ButtonWrapper>
      </WriteFooter>
    </Root>
  );
};

const Root = styled.div({
  display: 'flex',
  flex: '1 1 0%',
  minWidth: 0,
  flexDirection: 'column',
  justifyContent: 'space-between',
  boxShadow: 'rgb(0 0 0 / 2%) 0 0 8px',
  position: 'relative',
  zIndex: 1,
});

const WriteForm = styled.form({
  padding: '3rem',
  boxSizing: 'border-box',
});

const WriteFooter = styled.div({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  boxSizing: 'border-box',
  paddingLeft: '1rem',
  paddingRight: '1rem',
  height: '4rem',
  width: '100%',
  boxShadow: 'rgb(0 0 0 / 10%) 0 0 8px',
});

const ErrorMessage = styled.div({
  flex: '1 1 0%',
  margin: '0 1rem',
  color: dsPalette.themeError.toString(),
  fontSize: '.875rem',
  wordBreak: 'keep-all',
});

const ButtonWrapper = styled.div({
  display: 'flex',
});

const TagForm = styled.div({
  display: 'flex',
  alignItems: 'center',
  borderRadius: '4px',
  margin: '.75rem 0',
});

const TagWrapper = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  maxHeight: '132px',
  overflow: 'auto',
});

const Tag = styled.div({
  marginBottom: '.875rem',
  background: dsPalette.tag.background.toString(),
  paddingLeft: '1rem',
  paddingRight: '1rem',
  height: '2rem',
  borderRadius: '1rem',
  display: 'inline-flex',
  alignItems: 'center',
  marginRight: '.875rem',
  color: dsPalette.themePrimary.toString(),
  textDecoration: 'none',
  fontWeight: 500,
  fontSize: '1rem',
  cursor: 'pointer',
});

const buttonStyles: CSSProperties = {
  height: '2.5rem',
  fontSize: '1rem',
  padding: '0 1.25rem',
};

const inputStyles: CSSProperties = {
  padding: 0,
  fontSize: '1.125rem',
  marginBottom: '.55rem',
  marginTop: '.2rem',
};

const titleInputStyles: CSSProperties = {
  ...inputStyles,
  fontSize: '2.75rem',
  fontWeight: 800,
};

export default observer(PostWriter);
