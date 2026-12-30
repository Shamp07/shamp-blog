import { useEffect, useState } from 'react';
import { InfiniteData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useRouter } from 'next/router';

import * as T from '@types';

export const POST_LIST_KEY = 'post-list';

const POST_LIST_PATHS: Record<T.PostListStatus, string> = {
  PUBLISHED: '/api/posts/published',
  DRAFT: '/api/posts/drafts',
};

export const usePostList = (status: T.PostListStatus, firstPage: T.PostPage) =>
  useInfiniteQuery<
    T.PostPage,
    Error,
    InfiniteData<T.PostPage, string | null>,
    string[],
    string | null
  >({
    queryKey: [POST_LIST_KEY, status],
    queryFn: async ({ pageParam }) => {
      const { data } = await axios.get<T.PostPage>(POST_LIST_PATHS[status], {
        params: { cursor: pageParam ?? undefined },
      });
      return data;
    },
    initialPageParam: null,
    getNextPageParam: ({ nextCursor }) => nextCursor,
    initialData: { pages: [firstPage], pageParams: [null] },
  });

// 글을 열면 조회를 알리고, 이번 방문이 세어졌으면 그만큼 더한 조회수를 돌려준다.
export const useViewCount = ({ id, viewCount }: Pick<T.Post, 'id' | 'viewCount'>) => {
  const [isCounted, setIsCounted] = useState(false);
  // 화면을 연 뒤 글을 새로 받아도 이번 방문을 두 번 더하지 않게 처음 값을 기준으로 삼는다.
  const [initialCount] = useState(viewCount);

  useEffect(() => {
    axios
      .post<T.PostView>(`/api/posts/${id}/view`)
      .then(({ data }) => setIsCounted(data.isCounted))
      // 조회수를 세지 못해도 글을 읽는 데는 지장이 없다.
      .catch(() => undefined);
  }, [id]);

  return isCounted ? Math.max(viewCount, initialCount + 1) : viewCount;
};

export const usePostForEdit = () => {
  const { query } = useRouter();
  const id = typeof query.id === 'string' ? query.id : undefined;

  return useQuery({
    queryKey: ['posts', id],
    queryFn: async () => {
      const { data } = await axios.get<T.EditPost>('/api/posts', { params: { id } });
      return data;
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    enabled: !!id,
  });
};
