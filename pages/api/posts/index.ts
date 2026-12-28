import { NextApiRequest, NextApiResponse } from 'next';
import { v4 as uuidv4 } from 'uuid';

import * as database from '@database';
import authMiddleware from '@middleware/auth';
import cors from '@middleware/cors';
import * as T from '@types';
import { renderSummary, getImagePath } from '@utilities/marked';
import titleURLParser from '@utilities/parser';
import { POST_TABLE } from '@constants/database';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';

const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  await cors(request, response);

  if (request.method === T.RequestMethod.GET) {
    await getPost(request, response);
  } else if (request.method === T.RequestMethod.POST) {
    await addPost(request, response);
  } else if (request.method === T.RequestMethod.PUT) {
    await updatePost(request, response);
  } else if (request.method === T.RequestMethod.DELETE) {
    await deletePost(request, response);
  } else {
    response.status(405).end();
  }
};

const addPost = async (request: NextApiRequest, response: NextApiResponse) => {
  const { title, tags, content, isDraft } = request.body;

  const now = new Date().toISOString();

  const id = uuidv4();
  const slug = titleURLParser(title);
  const thumbnail = getImagePath(content);
  const postStatus = isDraft ? T.POST_STATUS.DRAFT : T.POST_STATUS.PUBLISHED;
  const summary = renderSummary(content);
  const publishedAt = isDraft ? undefined : now;
  const updatedAt = now;

  await database.put({
    TableName: POST_TABLE,
    Item: {
      id,
      tags,
      title,
      slug,
      content,
      postStatus,
      publishedAt,
      updatedAt,
      summary,
      thumbnail,
      viewCount: 0,
    },
    ConditionExpression: 'attribute_not_exists(id)',
  });

  response.status(201).end();
};

const getPost = async (request: NextApiRequest, response: NextApiResponse) => {
  const { id } = request.query;

  const post = await database.get<T.Post>({
    TableName: 'blog-post',
    Key: { id },
    ConsistentRead: true,
  });

  return response.status(200).json(post);
};

const updatePost = async (request: NextApiRequest, response: NextApiResponse) => {
  const { id, tags, title, content, isDraft } = request.body;

  const now = new Date().toISOString();
  const thumbnail = getImagePath(content);
  const slug = titleURLParser(title);

  const sets = [
    '#tags = :tags',
    '#title = :title',
    '#slug = :slug',
    '#content = :content',
    '#summary = :summary',
    '#postStatus = :postStatus',
    '#updatedAt = :now',
  ];
  const removes: string[] = [];
  const names: Record<string, string> = {
    '#tags': 'tags',
    '#title': 'title',
    '#slug': 'slug',
    '#content': 'content',
    '#summary': 'summary',
    '#postStatus': 'postStatus',
    '#updatedAt': 'updatedAt',
    '#thumbnail': 'thumbnail',
  };
  const values: Record<string, unknown> = {
    ':tags': tags,
    ':title': title,
    ':slug': slug,
    ':content': content,
    ':summary': renderSummary(content),
    ':postStatus': isDraft ? 'DRAFT' : 'PUBLISHED',
    ':now': now,
  };

  if (thumbnail) {
    sets.push('#thumbnail = :thumbnail');
    values[':thumbnail'] = thumbnail;
  } else {
    removes.push('#thumbnail');
  }

  if (!isDraft) {
    sets.push('#publishedAt = if_not_exists(#publishedAt, :now)');
    names['#publishedAt'] = 'publishedAt';
  }

  try {
    await database.update({
      TableName: POST_TABLE,
      Key: { id },
      UpdateExpression: `SET ${sets.join(', ')}${
        removes.length ? ` REMOVE ${removes.join(', ')}` : ''
      }`,
      ConditionExpression: 'attribute_exists(id)',
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
    });
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) {
      return response.status(404).end();
    }
    throw error;
  }

  return response.status(204).end();
};

const deletePost = async (request: NextApiRequest, response: NextApiResponse) => {
  const { id } = request.query;

  try {
    await database.update({
      TableName: POST_TABLE,
      Key: { id },
      UpdateExpression: 'SET postStatus = :deleted',
      ConditionExpression: 'attribute_exists(id)',
      ExpressionAttributeValues: {
        ':deleted': T.POST_STATUS.DELETED,
      },
    });
  } catch (error) {
    if (database.isConditionFailed(error)) return response.status(404).end();
    throw error;
  }

  return response.status(204).end();
};

export default authMiddleware(handler, T.USER_ROLE.ADMIN);
