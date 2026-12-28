import { GetServerSideProps } from 'next';

import NotExist from '@components/Article/NotExist';
import { POST_TABLE } from '@constants/database';
import * as T from '@types';
import { getPostPath } from '@utilities/route';

export const getServerSideProps: GetServerSideProps = async ({ params, res }) => {
  const database = await import('@database');

  const post = await database.get<T.Post>({
    TableName: POST_TABLE,
    Key: { id: String(params?.postId) },
  });

  if (post?.postStatus !== T.POST_STATUS.PUBLISHED) {
    res.statusCode = 404;
    return { props: {} };
  }

  // 제목을 고치면 slug도 바뀌므로 브라우저가 기억하지 않는 임시 리다이렉트를 쓴다.
  return { redirect: { destination: getPostPath(post), permanent: false } };
};

export default NotExist;
