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
