import { NextApiResponse } from 'next';
import path from 'path';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import * as T from '@types';
import authMiddleware from '@middleware/auth';
import awsCredentials from '@database/credentials';

const UPLOAD_URL_EXPIRES_IN = 300;

const s3 = new S3Client({
  credentials: awsCredentials,
  // 기본값이면 빈 본문의 체크섬이 주소에 들어가, 실제 파일을 올릴 때 S3가 거절한다.
  requestChecksumCalculation: 'WHEN_REQUIRED',
});

// 파일은 받지 않고 브라우저가 S3에 직접 올릴 주소만 발급한다. Vercel은 4.5MB가 넘는 요청을 받지 않는다.
const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  if (request.method !== T.RequestMethod.POST) {
    return response.status(405).json({ error: `Method '${request.method}' Not Allowed` });
  }

  const { name, type } = request.body ?? {};
  if (typeof name !== 'string' || typeof type !== 'string' || !type.startsWith('image/')) {
    return response.status(400).end();
  }

  const key = `images/${Date.now()}${path.extname(name)}`;

  try {
    const uploadUrl = await getSignedUrl(
      s3,
      new PutObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key, ContentType: type }),
      // 서명에 넣어야 요청한 형식 그대로만 올릴 수 있다.
      { expiresIn: UPLOAD_URL_EXPIRES_IN, signableHeaders: new Set(['content-type']) },
    );
    const body: T.ImageUpload = { uploadUrl, imageUrl: `${process.env.IMAGE_BASE_URL}/${key}` };

    return response.status(200).json(body);
  } catch (error) {
    console.error(error);
    return response.status(500).end();
  }
};

export default authMiddleware(handler, T.USER_ROLE.ADMIN);
