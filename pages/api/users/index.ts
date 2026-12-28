import { NextApiResponse } from 'next';
import { v4 as uuidv4 } from 'uuid';

import cors from '@middleware/cors';
import * as database from '@database';
import * as T from '@types';
import { USER_TABLE, USER_TABLE_EMAIL_PREFIX } from '@constants/database';
import { hashPassword } from '@utilities/password';

const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  await cors(request, response);
  if (request.method === T.RequestMethod.POST) {
    await addUser(request, response);
  }
};

const addUser = async (
  request: T.NextApiRequestToken,
  response: NextApiResponse<T.SignUpErrorResponse>,
) => {
  const { email, name, password } = request.body;

  const existingEmail = await database.get<Pick<T.UserItem, 'userId'>>({
    TableName: USER_TABLE,
    Key: { id: `${USER_TABLE_EMAIL_PREFIX}${email}` },
    ConsistentRead: true,
  });

  if (existingEmail) {
    const existingUser = await database.get<Pick<T.UserItem, 'userStatus'>>({
      TableName: USER_TABLE,
      Key: { id: existingEmail.userId },
      ConsistentRead: true,
    });

    if (!existingUser) return response.status(500).json({ code: 'USER_DATA_INCONSISTENT' });
    if (existingUser.userStatus !== T.USER_STATUS.UNVERIFIED)
      return response.status(409).json({ code: 'EMAIL_DUPLICATED' });

    await database.update({
      TableName: USER_TABLE,
      Key: { id: existingEmail.userId },
      UpdateExpression: 'SET #password = :password, #name = :name REMOVE salt',
      ConditionExpression: 'userStatus = :unverified',
      ExpressionAttributeNames: {
        '#password': 'password',
        '#name': 'name',
      },
      ExpressionAttributeValues: {
        ':password': await hashPassword(password),
        ':name': name,
        ':unverified': T.USER_STATUS.UNVERIFIED,
      },
    });

    return response.status(201).end();
  }

  const id = uuidv4();

  const user: T.UserItem = {
    id,
    email,
    name,
    password: await hashPassword(password),
    role: T.USER_ROLE.USER,
    userStatus: T.USER_STATUS.UNVERIFIED,
    createdAt: new Date().toISOString(),
  };

  await database.transactionWrite({
    TransactItems: [
      {
        Put: {
          TableName: USER_TABLE,
          Item: user,
          ConditionExpression: 'attribute_not_exists(id)',
        },
      },
      {
        Put: {
          TableName: USER_TABLE,
          Item: { id: `EMAIL#${email}`, userId: id },
          ConditionExpression: 'attribute_not_exists(id)',
        },
      },
    ],
  });

  return response.status(201).end();
};

export default handler;
