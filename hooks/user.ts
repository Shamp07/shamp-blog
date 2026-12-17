import { useMutation, useQueryClient } from 'react-query';
import axios from 'axios';

const useSignOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => axios.post('/api/users/sign-out'),
    onSuccess: () => {
      queryClient.resetQueries({ queryKey: ['auth', 'me'] });
    },
  });
};

export {
  // eslint-disable-next-line import/prefer-default-export
  useSignOut,
};
