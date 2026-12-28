import { useMutation } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';

import * as T from '@types';
import stores from '@stores';

const getResultMessage = ({ deletedCount, failedCount }: T.ImageCleanup) => {
  if (failedCount) {
    return `${deletedCount}장을 지웠고, ${failedCount}장은 지우지 못했습니다. 잠시 후 다시 시도해 주세요.`;
  }
  return deletedCount ? `이미지 ${deletedCount}장을 지웠습니다.` : '지울 이미지가 없습니다.';
};

const useCleanUpImages = () => {
  const { utilStore } = stores();

  const openAlert = (title: string, description: string) =>
    utilStore.openPopup({ type: T.PopupType.ALERT, title, description });

  return useMutation<T.ImageCleanup, AxiosError>({
    mutationFn: async () => {
      const { data } = await axios.delete<T.ImageCleanup>('/api/images');
      return data;
    },
    onSuccess: (result) =>
      openAlert(
        result.failedCount ? '일부 이미지를 지우지 못했습니다' : '이미지 정리를 마쳤습니다',
        getResultMessage(result),
      ),
    onError: ({ response }) =>
      openAlert(
        '이미지를 정리하지 못했습니다',
        response?.status === 401
          ? '로그인이 만료되었습니다. 다시 로그인한 뒤 시도해 주세요.'
          : '잠시 후 다시 시도해 주세요.',
      ),
  });
};

export { useCleanUpImages };
