import React, { useEffect, useRef } from 'react';
import { observer } from 'mobx-react-lite';
import styled from '@emotion/styled';
import CircularProgress from '@mui/material/CircularProgress';

import PostCard from '@components/Home/PostCard';
import Button from '@atoms/Button';
import { usePostList } from '@hooks/post';
import dsPalette from '@constants/ds-palette';
import { MediaQuery } from '@constants/styles';
import { SITE_NAME } from '@constants/site';
import * as T from '@types';

interface Props {
  firstPage: T.PostPage;
  status: T.PostListStatus;
}

// 목록 끝이 화면에 들어오기 전에 미리 다음 글을 불러온다.
const PRELOAD_MARGIN = '400px';

const Home = ({ firstPage, status }: Props) => {
  const { data, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } = usePostList(
    status,
    firstPage,
  );
  const endRef = useRef<HTMLDivElement>(null);

  const isDraft = status === T.POST_STATUS.DRAFT;
  const canLoadMore = hasNextPage && !isFetching && !isFetchNextPageError;

  // 불러온 뒤에도 목록 끝이 화면 안에 있으면 이어서 불러오도록, 불러올 때마다 다시 관찰한다.
  useEffect(() => {
    if (!endRef.current || !canLoadMore) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(endRef.current);

    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  const onRetry = () => {
    fetchNextPage();
  };

  const postCards = data.pages
    .flatMap(({ posts }) => posts)
    .map((post) => <PostCard key={post.id} post={post} isDraft={isDraft} />);

  const more = isFetchNextPageError ? (
    <>
      <span>글을 더 불러오지 못했습니다.</span>
      <Button variant="secondary" size="small" onClick={onRetry}>
        다시 시도
      </Button>
    </>
  ) : (
    <CircularProgress size="2rem" aria-label="글을 더 불러오는 중" />
  );

  return (
    <Root>
      <PageTitle>{isDraft ? '임시글 목록' : SITE_NAME}</PageTitle>
      <Wrapper>
        <Inner>{postCards}</Inner>
        {hasNextPage && <More ref={endRef}>{more}</More>}
      </Wrapper>
    </Root>
  );
};

const Root = styled.div({
  width: '1728px',
  margin: '3.5rem auto',

  [MediaQuery[T.Device.DESKTOP]]: {
    width: '1376px',
  },

  [MediaQuery[T.Device.LAPTOP]]: {
    width: '1024px',
  },

  [MediaQuery[T.Device.TABLET]]: {
    width: 'calc(100% - 2rem)',
    marginTop: '1rem',
    marginBottom: '1rem',
  },
});

// 화면에는 로고가 있으므로 검색엔진과 화면 낭독기에만 제목을 알려 준다.
const PageTitle = styled.h1({
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
});

const Wrapper = styled.div({
  flex: '1 1 0%',
});

const Inner = styled.div({
  display: 'flex',
  margin: '-1rem',
  flexWrap: 'wrap',

  [MediaQuery[T.Device.TABLET]]: {
    margin: 0,
  },
});

const More = styled.div({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '.75rem',
  padding: '3rem 0 1rem',
  color: dsPalette.typeSecond.toString(),
  fontSize: '.875rem',
});

export default observer(Home);
