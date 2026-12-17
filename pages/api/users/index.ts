import { NextApiResponse } from 'next';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

import cors from '@middleware/cors';
import * as database from '@database';
import * as T from '@types';
import { USER_TABLE, USER_TABLE_EMAIL_PREFIX } from '@constants/database';

const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  await cors(request, response);
  if (request.method === T.RequestMethod.POST) {
    await addUser(request, response);
  }
//   else if (request.method === T.RequestMethod.DELETE) {
//     await authMiddleware(deleteUser, T.Auth.USER)(request, response);
//   }
};

const addUser = async (
  request: T.NextApiRequestToken, response: NextApiResponse<T.SignUpErrorResponse>,
) => {
  const { email, name, password } = request.body;
  const salt = String(Math.round((new Date().valueOf() * Math.random())));
  const hashPassword = crypto.createHash('sha512').update(password + salt).digest('hex');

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
    if (existingUser.userStatus !== T.USER_STATUS.UNVERIFIED) return response.status(409).json({ code: 'EMAIL_DUPLICATED' });

    await database.update({
      TableName: USER_TABLE,
      Key: { id: existingEmail.userId },
      UpdateExpression: 'SET #password = :password, salt = :salt, #name = :name',
      ConditionExpression: 'userStatus = :unverified',
      ExpressionAttributeNames: {
        '#password': 'password',
        '#name': 'name',
      },
      ExpressionAttributeValues: {
        ':password': hashPassword,
        ':salt': salt,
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
    salt,
    name,
    password: hashPassword,
    role: T.USER_ROLE.USER,
    userStatus: T.USER_STATUS.UNVERIFIED,
    createdAt: new Date().toISOString(),
  };

  await database.TransactionWrite({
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

// const deleteUser = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
//   const { email: emailText } = request.query;
//   const { email, id } = request.decodedToken;

//   if (email !== emailText) {
//     return response.json({
//       success: true,
//       code: 2,
//     });
//   }

//   await database.query(DELETE_USER, [emailText, id]);

//   return response.json({
//     success: true,
//     code: 1,
//   });
// };

// const INSERT_USER = `
//   INSERT INTO "user" (
//     email,
//     password,
//     salt,
//     name
//   ) VALUES (
//     $1,
//     $2,
//     $3,
//     $4
//   )
// `;

// const UPDATE_USER = `
//   UPDATE "user"
//   SET
//     password = $2,
//     salt = $3,
//     name = $4
//   WHERE email = $1
// `;

// const SELECT_USER_DUPLICATE = `
//   SELECT
//     verify_fl AS "verifyFl"
//   FROM "user"
//   WHERE email = $1
// `;

// const DELETE_USER = `
//   UPDATE "user"
//   SET delete_fl = true
//   WHERE email = $1
//   AND id = $2
// `;

export default handler;
