import { NextApiRequest } from 'next';

export interface NextApiRequestToken extends NextApiRequest {
  decodedToken: AuthToken;
}

export type EncodedAuthToken = string;

export interface AuthToken extends Pick<User, 'adminFl'> {
  sub: string;
  iat: number;
  exp: number;
}

export interface User {
  id: string;
  name: string;
  adminFl: boolean;
}

export const USER_STATUS = {
  UNVERIFIED: 'UNVERIFIED',
  ACTIVE: 'ACTIVE',
  DELETED: 'DELETED',
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

export const USER_ROLE = {
  USER: 'USER',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export interface UserItem extends Pick<User, 'id' | 'name'> {
  userId?: User['id'];
  salt: string;
  email: string;
  password: string;
  role: UserRole;
  userStatus: UserStatus;
  verificationCode?: number;
  createdAt: string;
}

type UserDataInconsistent = 'USER_DATA_INCONSISTENT';

type SignUpErrorCode = 'EMAIL_DUPLICATED' | UserDataInconsistent;

type VerificationErrorCode = 'VERIFICATION_CODE_MISMATCH' | 'USER_NOT_FOUND' | UserDataInconsistent;

export type SignUpErrorResponse = {
  code: SignUpErrorCode,
};

export type VerifiactionErrorResponse = {
  code: VerificationErrorCode,
};

export enum RequestMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
}

export interface Response<R = undefined> {
  success: boolean;
  result?: R;
  code?: number;
}

export enum Auth {
  USER = 'user',
  ADMIN = 'admin',
}

export type Tag = string;

export interface Post {
  id: string;
  tags: string[];
  title: string;
  slug: string;
  content: string;
  summary: string;
  thumbnail: string;
  publishedAt: string;
  editedAt: string;
}

export type PostSummary = Pick<Post, 'id' | 'tags' | 'title' | 'slug' | 'summary' | 'thumbnail' | 'publishedAt' | 'editedAt'>;

export type EditPost = Pick<Post, 'id' | 'tags' | 'title' | 'content'>;

export enum Device {
  MOBILE = 'mobile',
  TABLET = 'tablet',
  LAPTOP = 'laptop',
  DESKTOP = 'desktop',
}

export enum PopupType {
  CONFIRM,
}
