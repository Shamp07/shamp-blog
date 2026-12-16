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
  id: number;
  name: string;
  adminFl: boolean;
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
