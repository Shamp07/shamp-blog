import React from 'react';

import Home from '@components/Home';
import * as T from '@types';
import { GetServerSideProps } from 'next';
import { QueryCommand } from "@aws-sdk/lib-dynamodb";

interface Props {
  posts: T.Post[];
}

const Page = ({ posts }: Props) => <Home posts={posts} isTemporary={false} />;

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const { docClient } = await import('@database');
  const { Items } = await docClient.send(
    new QueryCommand({
      TableName: "blog-post",
      IndexName: "postStatus-publishedAt-index",
      KeyConditionExpression: "postStatus = :status",
      ExpressionAttributeValues: { ":status": "PUBLISHED" },
      ScanIndexForward: false,
      Limit: 10,
    }),
  );
  return { props: { posts: Items } };
};

export default Page;
