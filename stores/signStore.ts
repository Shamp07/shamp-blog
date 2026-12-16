import { observable } from 'mobx';
import cookie from 'js-cookie';
import axios from 'axios';

import * as T from '@types';
import utilStore from './utilStore';

export interface SignStore {
  signIn(form: {
    email: string;
    password: string;
  }): Promise<T.Response<T.EncodedAuthToken>>;
  signOut(): void;
}

const signStore: SignStore = {
  async signIn(signInForm) {
    const res = await axios.post('/api/user/login', signInForm);
    return res.data;
  },
  signOut() {
    utilStore.closeHeaderMenu();
    cookie.remove('auth');
    // this.userData = null;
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
