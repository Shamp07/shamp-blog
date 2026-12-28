import { NextApiResponse } from 'next';
import multer from 'multer';
import multerS3 from 'multer-s3';
import path from 'path';
import { S3Client } from '@aws-sdk/client-s3';

import * as T from '@types';
import authMiddleware from '@middleware/auth';
import awsCredentials from '@database/credentials';

type Upload = (request: unknown, response: unknown, next: (error?: unknown) => void) => void;

interface UploadedRequest {
  file?: Express.MulterS3.File;
}

const s3 = new S3Client({ credentials: awsCredentials });

// multer 타입은 Express 요청을 요구하지만 Next API의 요청으로도 동작한다.
const upload = multer({
  storage: multerS3({
    s3,
    bucket: process.env.S3_BUCKET ?? '',
    // 지정하지 않으면 application/octet-stream으로 저장된다.
    contentType: (req, file, cb) => cb(null, file.mimetype),
    key(req, file, cb) {
      cb(null, `images/${Date.now().toString()}${path.extname(file.originalname)}`);
    },
  }),
}).single('image') as Upload;

const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  if (request.method !== T.RequestMethod.POST) {
    return response.status(405).json({ error: `Method '${request.method}' Not Allowed` });
  }

  try {
    await new Promise<void>((resolve, reject) => {
      upload(request, response, (error) => (error ? reject(error) : resolve()));
    });
  } catch (error) {
    console.error(error);
    return response.status(500).end();
  }

  const { file } = request as UploadedRequest;
  if (!file) return response.status(400).end();

  return response.status(200).json(`${process.env.IMAGE_BASE_URL}/${file.key}`);
};

export const config = {
  api: {
    bodyParser: false,
  },
};

export default authMiddleware(handler, T.USER_ROLE.ADMIN);
