import { useState } from 'react';
import { InfiniteData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';

import * as T from '@types';
import stores from '@stores';
import { POST_LIST_KEY } from './post';

const POLLING_INTERVAL = 3000;

type AiPost = Pick<T.Post, 'id'> & T.PostAi;

interface Change {
  ai: T.PostAi;
  // 이 시각까지 요청한 결과보다 이 변경이 나중이다.
  until: string;
}

const getAiPath = (id: T.Post['id']) => `/api/posts/${id}/ai`;

// 다듬는 중이면 끝날 때까지 결과를 확인하고, 다시 요청하거나 지울 수 있게 한다.
export const usePostAi = (post: AiPost) => {
  const queryClient = useQueryClient();
  const { utilStore } = stores();
  const { id } = post;

  // 이 화면에서 요청하거나 지운 내용. 그 뒤에 새로 받은 글이 더 최신이면 쓰지 않는다.
  const [change, setChange] = useState<Change>();
  const latest: T.PostAi = change && change.until >= (post.aiRequestedAt ?? '') ? change.ai : post;
  const isProcessing = latest.aiStatus === T.AI_STATUS.PROCESSING;

  const { data } = useQuery<T.PostAi>({
    queryKey: ['post-ai', id, latest.aiRequestedAt],
    queryFn: async () => {
      const response = await axios.get<T.PostAi>(getAiPath(id));
      return response.data;
    },
    initialData: { aiStatus: latest.aiStatus, aiRequestedAt: latest.aiRequestedAt },
    staleTime: Infinity,
    enabled: isProcessing,
    refetchInterval: ({ state }) =>
      state.status === 'success' && state.data?.aiStatus === T.AI_STATUS.PROCESSING
        ? POLLING_INTERVAL
        : false,
  });

  const ai = isProcessing ? data : latest;

  const applyChange = (next: T.PostAi) => {
    setChange({ ai: next, until: next.aiRequestedAt ?? ai.aiRequestedAt ?? '' });
    // 이미 받아 둔 목록에도 반영해, 목록으로 돌아갔을 때 옛 상태가 보이지 않게 한다.
    queryClient.setQueriesData<InfiniteData<T.PostPage, string | null>>(
      { queryKey: [POST_LIST_KEY] },
      (list) =>
        list && {
          ...list,
          pages: list.pages.map((page) => ({
            ...page,
            posts: page.posts.map((item) =>
              item.id === id
                ? {
                    ...item,
                    aiStatus: next.aiStatus,
                    aiRequestedAt: next.aiRequestedAt,
                    aiSummary: undefined,
                  }
                : item,
            ),
          })),
        },
    );
  };

  const openErrorPopup =
    (title: string) =>
    ({ response }: AxiosError) =>
      utilStore.openPopup({
        type: T.PopupType.ALERT,
        title,
        description:
          response?.status === 401
            ? '로그인이 만료되었습니다. 다시 로그인한 뒤 시도해 주세요.'
            : '잠시 후 다시 시도해 주세요.',
      });

  const requestMutation = useMutation<T.PostAi, AxiosError, string>({
    mutationFn: async (instruction) => {
      const response = await axios.post<T.PostAi>(getAiPath(id), { instruction });
      return response.data;
    },
    onSuccess: applyChange,
    onError: openErrorPopup('AI에게 요청하지 못했습니다'),
  });

  const removeMutation = useMutation<void, AxiosError>({
    mutationFn: () => axios.delete(getAiPath(id)),
    onSuccess: () => applyChange({}),
    onError: openErrorPopup('AI 글을 삭제하지 못했습니다'),
  });

  return {
    ai,
    request: requestMutation.mutate,
    isRequesting: requestMutation.isPending,
    remove: () => removeMutation.mutate(),
    isRemoving: removeMutation.isPending,
  };
};
