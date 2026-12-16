import * as T from '@types';
import jwt from 'jsonwebtoken';

import config from '@config/jwt.config.json';

// export const isAdmin = ({ req, res }: NextPageContext) => {
//   const isServer = Boolean(req && res);

//   if (isServer) {
//     const cookieStr = req?.headers.cookie;

//     if (!cookieStr) return false;

//     const { auth } = cookie.parse(cookieStr);

//     let decodedToken: T.AuthToken | undefined;
//     try {
//       decodedToken = jwt.verify(auth, config.secret) as T.AuthToken;
//     } catch {
//       return false;
//     }

//     return auth && decodedToken.adminFl;
//   }

//   const { signStore } = stores();
//   const { userData } = signStore;

//   return userData?.adminFl;
// };

// eslint-disable-next-line import/prefer-default-export
export const verifyAuthToken = (token?: string) => {
  let decodedToken: T.AuthToken | undefined;
  if (!token) {
    return {
      success: false,
    };
  }

  try {
    decodedToken = jwt.verify(token, config.secret) as T.AuthToken;
    return {
      success: true,
      userData: decodedToken,
    };
  } catch (e) {
    return {
      success: false,
    };
  }
};
