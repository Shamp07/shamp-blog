import { NextApiResponse } from 'next';
import { v4 as uuidv4 } from 'uuid';

import cors from '@middleware/cors';
import * as database from '@database';
import * as T from '@types';
import { USER_TABLE, USER_TABLE_EMAIL_PREFIX } from '@constants/database';
import { hashPassword } from '@utilities/password';
import { emailValidator, passwordValidator } from '@utilities/validators';
import { createSignUpToken } from '@utilities/verification';

const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  await cors(request, response);
  if (request.method === T.RequestMethod.POST) {
    return addUser(request, response);
  }

  return response.status(405).end();
};

const addUser = async (
  request: T.NextApiRequestToken,
  response: NextApiResponse<T.SignUpResponse | T.SignUpErrorResponse>,
) => {
  const { email, name, password } = request.body;

  if (!isValidInput(email, name, password))
    return response.status(400).json({ code: 'INVALID_INPUT' });

  const { token, tokenHash } = createSignUpToken();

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

    try {
      // 토큰도 함께 바꿔서, 이전에 가입을 시도한 쪽이 새 비밀번호로 된 계정을 인증하지 못하게 한다.
      await database.update({
        TableName: USER_TABLE,
        Key: { id: existingEmail.userId },
        UpdateExpression:
          'SET #password = :password, #name = :name, signUpTokenHash = :tokenHash REMOVE salt',
        ConditionExpression: 'userStatus = :unverified',
        ExpressionAttributeNames: {
          '#password': 'password',
          '#name': 'name',
        },
        ExpressionAttributeValues: {
          ':password': await hashPassword(password),
          ':name': name,
          ':tokenHash': tokenHash,
          ':unverified': T.USER_STATUS.UNVERIFIED,
        },
      });
    } catch (error) {
      // 처리하는 사이에 인증이 끝난 경우
      if (database.isConditionFailed(error))
        return response.status(409).json({ code: 'EMAIL_DUPLICATED' });
      throw error;
    }

    return response.status(201).json({ signUpToken: token });
  }

  const id = uuidv4();

  const user: T.UserItem = {
    id,
    email,
    name,
    password: await hashPassword(password),
    role: T.USER_ROLE.USER,
    userStatus: T.USER_STATUS.UNVERIFIED,
    signUpTokenHash: tokenHash,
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

  return response.status(201).json({ signUpToken: token });
};

const isValidInput = (email: unknown, name: unknown, password: unknown) =>
  typeof email === 'string' &&
  typeof name === 'string' &&
  typeof password === 'string' &&
  emailValidator(email) &&
  name.trim() !== '' &&
  !passwordValidator(password, password);

export default handler;
