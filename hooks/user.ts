import { useMutation, useQueryClient } from '@tanstack/react-query';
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

export { useSignOut };
