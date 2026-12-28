import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useRouter } from 'next/router';

import * as T from '@types';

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
