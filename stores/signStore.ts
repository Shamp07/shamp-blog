import { observable } from 'mobx';
import axios from 'axios';

import * as T from '@types';

export interface SignStore {
  signIn(form: {
    email: string;
    password: string;
  }): Promise<T.Response<T.EncodedAuthToken>>;
}

const signStore: SignStore = {
  async signIn(signInForm) {
    const res = await axios.post('/api/users/sign-in', signInForm);
    return res.data;
  },
};

export default (() => {
  let instance: SignStore | undefined;
  const initialize = () => ({
    ...signStore,
  });
  return () => {
    if (!instance) {
      instance = initialize();
    }
    return observable(instance);
  };
})();
