import axios from 'axios';
import { useQuery } from 'react-query';

import * as T from '@types';

const useAuth = () => useQuery<T.User>(['auth', 'me'], async () => {
  const { data } = await axios.get('/api/auth/me');
  return data.user;
});

export {
  // eslint-disable-next-line import/prefer-default-export
  useAuth,
};
