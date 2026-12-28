import { NextApiRequest, NextApiResponse } from 'next';

import smtpTransport from '@utilities/mail';
import * as database from '@database';
import cors from '@middleware/cors';
import * as T from '@types';
import { USER_TABLE, USER_TABLE_EMAIL_PREFIX } from '@constants/database';

const handler = async (request: NextApiRequest, response: NextApiResponse) => {
  await cors(request, response);

  if (request.method === T.RequestMethod.POST) {
    const { email } = request.body;
    const code = generateRandom(111111, 999999);

    const mailOptions = {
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
              만약 코드를 정상적으로 입력하여도, 인증 실패 한다면 메일을 재전송 해주세요.<br />
            </p>
          </div>
        </div>
      `,
    };

    await smtpTransport.sendMail(mailOptions);
    smtpTransport.close();

    const existingEmail = await database.get<Pick<T.UserItem, 'userId'>>({
      TableName: USER_TABLE,
      Key: { id: `${USER_TABLE_EMAIL_PREFIX}${email}` },
      ConsistentRead: true,
    });

    if (!existingEmail) return response.status(500).json({ code: 'USER_DATA_INCONSISTENT' });

    await database.update({
      TableName: USER_TABLE,
      Key: { id: existingEmail.userId },
      UpdateExpression: 'SET verificationCode = :verificationCode',
      ConditionExpression: 'attribute_exists(id)',
      ExpressionAttributeValues: {
        ':verificationCode': code,
      },
    });

    return response.status(204).end();
  }

  return response.status(204).end();
};

const generateRandom = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export default handler;
