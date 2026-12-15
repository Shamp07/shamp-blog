import React from 'react';
import { NextPageContext } from 'next';

import stores from '@stores';
import Article from '@components/Article';

const Post = () => <Article />;

Post.getInitialProps = async ({ query }: NextPageContext) => {
  const { postStore } = stores();

  const postId = String(query.postId);

  await postStore.getPost(postId);

  return {};
};

export default Post;
