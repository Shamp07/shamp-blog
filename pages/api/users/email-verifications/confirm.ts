import { NextApiRequest, NextApiResponse } from 'next';

import * as database from '@database';
import cors from '@middleware/cors';
import * as T from '@types';
import { USER_TABLE, USER_TABLE_EMAIL_PREFIX } from '@constants/database';

const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  await cors(request, response);

  if (request.method === T.RequestMethod.POST) {
    await verifyUser(request, response);
  }
};

const verifyUser = async (
  request: NextApiRequest,
  response: NextApiResponse<T.VerifiactionErrorResponse>,
) => {
  const { email, code } = request.body;

  const existingEmail = await database.get<Pick<T.UserItem, 'userId'>>({
    TableName: USER_TABLE,
    Key: { id: `${USER_TABLE_EMAIL_PREFIX}${email}` },
    ConsistentRead: true,
  });

  if (!existingEmail) return response.status(500).json({ code: 'USER_NOT_FOUND' });

  const existingUser = await database.get<Pick<T.UserItem, 'verificationCode' | 'id'>>({
    TableName: USER_TABLE,
    Key: { id: existingEmail.userId },
    ConsistentRead: true,
  });

  if (!existingUser) return response.status(500).json({ code: 'USER_DATA_INCONSISTENT' });

  if (existingUser.verificationCode !== code)
    return response.status(400).json({ code: 'VERIFICATION_CODE_MISMATCH' });

  await database.update({
    TableName: USER_TABLE,
    Key: { id: existingUser.id },
    UpdateExpression: 'SET userStatus = :active',
    ConditionExpression: 'userStatus = :unverified',
    ExpressionAttributeValues: {
      ':active': T.USER_STATUS.ACTIVE,
      ':unverified': T.USER_STATUS.UNVERIFIED,
    },
  });

  return response.status(204).end();
};

export default handler;
