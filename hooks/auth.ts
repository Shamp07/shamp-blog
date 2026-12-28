import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

import * as T from '@types';

const useAuth = () =>
  useQuery<T.User | null>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const { data } = await axios.get('/api/auth/me');
      return data.user;
    },
  });

export { useAuth };
