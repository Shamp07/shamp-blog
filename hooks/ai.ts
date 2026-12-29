import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';

import * as T from '@types';
import stores from '@stores';

const POLLING_INTERVAL = 3000;

type AiPost = Pick<T.Post, 'id'> & T.PostAi;

const getAiPath = (id: T.Post['id']) => `/api/posts/${id}/ai`;

// 다듬는 중이면 끝날 때까지 결과를 확인하고, 실패하면 다시 요청할 수 있게 한다.
export const usePostAi = (post: AiPost) => {
  const { utilStore } = stores();
  const { id } = post;

  const [requested, setRequested] = useState<T.PostAi>();
  // 다시 요청한 뒤에 목록을 새로 받았을 수도 있으므로 더 나중에 요청한 쪽을 쓴다.
  const latest: T.PostAi =
    requested && (requested.aiRequestedAt ?? '') > (post.aiRequestedAt ?? '') ? requested : post;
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

  const mutation = useMutation<T.PostAi, AxiosError>({
    mutationFn: async () => {
      const response = await axios.post<T.PostAi>(getAiPath(id));
      return response.data;
    },
    onSuccess: setRequested,
    onError: ({ response }) =>
      utilStore.openPopup({
        type: T.PopupType.ALERT,
        title: '다시 요청하지 못했습니다',
        description:
          response?.status === 401
            ? '로그인이 만료되었습니다. 다시 로그인한 뒤 시도해 주세요.'
            : '잠시 후 다시 시도해 주세요.',
      }),
  });

  return {
    ai: isProcessing ? data : latest,
    retry: () => mutation.mutate(),
    isRetrying: mutation.isPending,
  };
};
