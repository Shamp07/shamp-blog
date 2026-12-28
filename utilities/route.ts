import * as T from '@types';

export enum Page {
  HOME = '/',
  SIGN_IN = '/signin',
  SIGN_UP = '/signup',
  POSTS = '/posts',
  DRAFTS = '/drafts',
  WRITE = '/write',
}

// 제목이 기호로만 되어 있으면 slug가 비므로, 주소가 /posts/[postId]로 되돌아가지 않게 대신 채운다.
export const getPostPath = ({ id, slug }: Pick<T.Post, 'id' | 'slug'>) =>
  `${Page.POSTS}/${id}/${encodeURIComponent(slug || 'post')}`;
