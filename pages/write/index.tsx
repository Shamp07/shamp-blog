import React from 'react';
import { GetServerSideProps } from 'next';

import PostEditor from '@components/PostEditor';
import { Page } from '@utilities/route';
import * as T from '@types';
import { authenticate } from '@middleware/auth';

const WritePage = () => <PostEditor />;

export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const result = await authenticate(req.cookies.token, T.USER_ROLE.ADMIN);
  if (!result.ok) return { redirect: { destination: Page.HOME, permanent: false } };
  return { props: {} };
};

export default WritePage;
