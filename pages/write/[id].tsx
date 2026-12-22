import { GetServerSideProps } from 'next';

import * as T from '@types';
import Write from '@components/PostEditor';
import { Page } from '@utilities/route';
import { authenticate } from '@middleware/auth';

export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const result = await authenticate(req.cookies.token, T.USER_ROLE.ADMIN);
  if (!result.ok) return { redirect: { destination: Page.HOME, permanent: false } };
  return { props: {} };
};

export default Write;
