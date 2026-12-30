import { NextApiRequest } from 'next';

export interface NextApiRequestToken extends NextApiRequest {
  decodedToken: AuthToken;
}

export type EncodedAuthToken = string;

export interface AuthToken extends Pick<User, 'role'> {
  sub: string;
  iat: number;
  exp: number;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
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

// 시각은 모두 epoch 밀리초
export interface Verification {
  code: string;
  attempts: number;
  sentAt: number;
  expiresAt: number;
  sendCount: number;
  windowStartedAt: number;
}

export interface UserItem extends User {
  userId?: User['id'];
  salt?: string;
  email: string;
  password: string;
  userStatus: 'UNVERIFIED' | 'ACTIVE' | 'DELETED';
  verification?: Verification;
  signUpTokenHash?: string;
  createdAt: string;
}

type UserDataInconsistent = 'USER_DATA_INCONSISTENT';

type UserNotFound = 'USER_NOT_FOUND';

type InvaildCredentials = 'INVALID_CREDENTIALS';

type SignUpErrorCode = 'INVALID_INPUT' | 'EMAIL_DUPLICATED' | UserDataInconsistent;

type EmailAlreadyVerified = 'EMAIL_ALREADY_VERIFIED';

type SendVerificationErrorCode =
  | 'VERIFICATION_RESEND_COOLDOWN'
  | 'VERIFICATION_SEND_LIMIT_EXCEEDED'
  | EmailAlreadyVerified
  | UserDataInconsistent;

type VerificationErrorCode =
  | 'VERIFICATION_CODE_MISMATCH'
  | 'VERIFICATION_CODE_EXPIRED'
  | 'VERIFICATION_ATTEMPTS_EXCEEDED'
  | 'SIGN_UP_REPLACED'
  | EmailAlreadyVerified
  | UserNotFound
  | UserDataInconsistent;

type SignInErrorCode =
  | UserNotFound
  | InvaildCredentials
  | UserDataInconsistent
  | 'ACCOUNT_DELETED'
  | 'EMAIL_NOT_VERIFIED';

type ErrorResponse<T> = {
  code: T;
};

export interface SignUpResponse {
  signUpToken: string;
}

export type SignUpErrorResponse = ErrorResponse<SignUpErrorCode>;

export type SendVerificationErrorResponse = ErrorResponse<SendVerificationErrorCode>;

export type VerificationErrorResponse = ErrorResponse<VerificationErrorCode>;

export type SignInErrorResponse = ErrorResponse<SignInErrorCode>;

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

export type Tag = string;

export const AI_STATUS = {
  PROCESSING: 'PROCESSING',
  DONE: 'DONE',
  FAILED: 'FAILED',
} as const;

export type AiStatus = (typeof AI_STATUS)[keyof typeof AI_STATUS];

// AI가 다듬은 글. 이 기능이 생기기 전에 발행한 글과 임시 글에는 없을 수 있다.
export interface PostAi {
  aiStatus?: AiStatus;
  aiRequestedAt?: string;
  aiContent?: string;
  aiSummary?: string;
}

export interface Post extends PostAi {
  id: string;
  tags: string[];
  title: string;
  slug: string;
  content: string;
  summary: string;
  thumbnail: string;
  publishedAt: string;
  updatedAt: string;
  postStatus: PostStatus;
  viewCount: number;
}

export const POST_STATUS = {
  PUBLISHED: 'PUBLISHED',
  DRAFT: 'DRAFT',
  DELETED: 'DELETED',
} as const;

export type PostStatus = (typeof POST_STATUS)[keyof typeof POST_STATUS];

export type PostSummary = Omit<Post, 'content' | 'aiContent'>;

export interface PostView {
  isCounted: boolean;
}

export type PostLink = Pick<Post, 'id' | 'title' | 'slug'>;

export interface PostNeighbors {
  previous: PostLink | null;
  next: PostLink | null;
}

export type PostListStatus = Exclude<PostStatus, 'DELETED'>;

export interface PostPage {
  posts: PostSummary[];
  nextCursor: string | null;
}

export type EditPost = Pick<Post, 'id' | 'tags' | 'title' | 'content' | 'postStatus'>;

export enum Device {
  MOBILE = 'mobile',
  TABLET = 'tablet',
  LAPTOP = 'laptop',
  DESKTOP = 'desktop',
}

export enum PopupType {
  CONFIRM,
  ALERT,
}

export interface ImageUpload {
  uploadUrl: string;
  imageUrl: string;
}

export interface ImageCleanup {
  deletedCount: number;
  failedCount: number;
}
