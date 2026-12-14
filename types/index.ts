import { RootStore } from '@stores';
import { NextApiRequest } from 'next';
import { AppProps } from 'next/app';

export interface MyAppProps extends AppProps {
  initialMobxState: RootStore;
}

export interface NextApiRequestToken extends NextApiRequest {
  decodedToken: AuthToken;
}

export type EncodedAuthToken = string;

export interface AuthToken {
  id: number;
  email: string;
  name: string;
  adminFl: boolean;
  verifyFl: boolean;
  iat: number;
  exp: number;
}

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
  id: number;
  tags: string;
  title: string;
  slug: string;
  content: string;
  summary: string;
  thumbnail: string;
  publishedAt: string;
  editedAt: string;
}

export type PostSummary = Pick<
  Post,
 'id' | 'tags' | 'title' | 'slug' | 'summary' | 'thumbnail' | 'publishedAt' | 'editedAt'
>;

export interface Article {
  id: number;
  tags: string[];
  title: string;
  content: string;
  shortContent: string;
  thumbnail: string;
  viewCnt: number;
  likeCnt: number;
  time: string;
  modifiedTime: string;
}

export type EditArticle = Pick<Article, 'id' | 'tags' | 'title' | 'content'>;

export interface User {
  id: number;
  name: string;
  verifyFl: boolean;
  adminFl: boolean;
  exp: number;
  iat: number;
}

export enum Device {
  MOBILE = 'mobile',
  TABLET = 'tablet',
  LAPTOP = 'laptop',
  DESKTOP = 'desktop',
}

export enum PopupType {
  CONFIRM,
}
