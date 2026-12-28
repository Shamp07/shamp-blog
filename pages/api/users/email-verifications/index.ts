import { NextApiRequest, NextApiResponse } from 'next';

import smtpTransport from '@utilities/mail';
import * as database from '@database';
import cors from '@middleware/cors';
import * as T from '@types';
import { USER_TABLE, USER_TABLE_EMAIL_PREFIX } from '@constants/database';
import { createVerification, getSendError } from '@utilities/verification';

const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  await cors(request, response);

  if (request.method === T.RequestMethod.POST) {
    await sendVerification(request, response);
    return;
  }

  response.status(204).end();
};

const sendVerification = async (
  request: NextApiRequest,
  response: NextApiResponse<T.SendVerificationErrorResponse>,
) => {
  const { email } = request.body;

  const existingEmail = await database.get<Pick<T.UserItem, 'userId'>>({
    TableName: USER_TABLE,
    Key: { id: `${USER_TABLE_EMAIL_PREFIX}${email}` },
    ConsistentRead: true,
  });

  if (!existingEmail) return response.status(500).json({ code: 'USER_DATA_INCONSISTENT' });

  const existingUser = await database.get<Pick<T.UserItem, 'id' | 'userStatus' | 'verification'>>({
    TableName: USER_TABLE,
    Key: { id: existingEmail.userId },
    ConsistentRead: true,
  });

  if (!existingUser) return response.status(500).json({ code: 'USER_DATA_INCONSISTENT' });

  const { id, userStatus, verification: previous } = existingUser;

  if (userStatus !== T.USER_STATUS.UNVERIFIED)
    return response.status(409).json({ code: 'EMAIL_ALREADY_VERIFIED' });

  const now = Date.now();
  const sendError = getSendError(previous, now);

  if (sendError) return response.status(429).json({ code: sendError });

  const verification = createVerification(previous, now);

  try {
    // 메일보다 먼저 저장해서, 동시에 들어온 요청 중 하나만 메일을 보내게 한다.
    await replaceVerification(id, previous, verification);
  } catch (error) {
    if (database.isConditionFailed(error))
      return response.status(429).json({ code: 'VERIFICATION_RESEND_COOLDOWN' });
    throw error;
  }

  try {
    await smtpTransport.sendMail(createMail(email, verification.code));
  } catch (error) {
    // 메일을 못 보냈으면 바로 다시 요청할 수 있도록 이전 상태로 되돌린다.
    await replaceVerification(id, verification, previous).catch(console.error);
    throw error;
  } finally {
    smtpTransport.close();
  }

  return response.status(204).end();
};

// 읽은 뒤에 다른 요청이 새로 발급하지 않았을 때만 next로 바꾼다.
const replaceVerification = (
  id: T.User['id'],
  current: T.Verification | undefined,
  next: T.Verification | undefined,
) =>
  database.update({
    TableName: USER_TABLE,
    Key: { id },
    UpdateExpression: next
      ? 'SET #verification = :next REMOVE verificationCode'
      : 'REMOVE #verification',
    ConditionExpression: `userStatus = :unverified AND ${
      current ? '#verification.#sentAt = :currentSentAt' : 'attribute_not_exists(#verification)'
    }`,
    ExpressionAttributeNames: {
      '#verification': 'verification',
      ...(current && { '#sentAt': 'sentAt' }),
    },
    ExpressionAttributeValues: {
      ':unverified': T.USER_STATUS.UNVERIFIED,
      ':currentSentAt': current?.sentAt,
      ':next': next,
    },
  });

const createMail = (email: string, code: string) => ({
  from: { name: 'Shamp', address: process.env.SMTP_USER ?? '' },
  to: email,
  subject: '[shamp-blog] 인증 이메일 입니다.',
  html: `
    <div
      style="
        font-family: 'Apple SD Gothic Neo', 'sans-serif' !important;
        width: 540px;
        height: 600px;
        border-top: 4px solid #2d79c7;
        margin: 100px auto;
        padding: 30px 0;
        box-sizing: border-box;
      "
    >
      <h1 style="margin: 0; padding: 0 5px; font-size: 28px; font-weight: 400;">
        <span style="font-size: 15px; margin: 0 0 10px 3px;">
          <b>Shamp Blog</b>
        </span>
        <br />
        <span style="color: #2d79c7;">메일인증</span> 안내입니다.
      </h1>
      <p style="font-size: 16px; line-height: 26px; margin-top: 50px; padding: 0 5px;">
        안녕하세요.<br />
        Shamp Blog 에 가입해 주셔서 진심으로 감사드립니다.<br />
        아래 <b style="color: #2d79c7;">'인증 번호'</b> 를 입력하여 회원가입을 완료해주세요.<br />
        감사합니다.
      </p>
      <a style="color: #FFF; text-decoration: none; text-align: center;" target="_blank">
        <p
          style="
            display: inline-block;
            width: 210px;
            height: 45px;
            margin: 30px 5px 40px;
            background: #2d79c7;
            line-height: 45px;
            vertical-align: middle;
            font-size: 25px;
          "
        >
          ${code}
        </p>
      </a>
      <div style="border-top: 1px solid #DDD; padding: 5px;">
        <p style="font-size: 13px; line-height: 21px; color: #555;">
          인증 번호는 10분 동안 유효합니다. 시간이 지났다면 인증 화면에서 재전송 해주세요.<br />
        </p>
      </div>
    </div>
  `,
});

export default handler;
