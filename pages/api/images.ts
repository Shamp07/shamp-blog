import { NextApiRequest, NextApiResponse } from 'next';
import multer from 'multer';
import multerS3 from 'multer-s3';
import path from 'path';
import nextConnect from 'next-connect';
import { S3Client } from '@aws-sdk/client-s3';

import * as T from '@types';
import authMiddleware from '@middleware/auth';

const s3 = new S3Client({ region: process.env.AWS_REGION });

const upload = multer({
  storage: multerS3({
    s3,
    bucket: process.env.S3_BUCKET ?? '',
    key(req, file, cb) {
      cb(null, `images/${Date.now().toString()}${path.extname(file.originalname)}`);
    },
  }),
});

const handler = nextConnect<NextApiRequest, NextApiResponse>({
  onError(err, req, res) {
    res.status(500).end();
  },
  onNoMatch(req, res) {
    res.status(405).json({ error: `Method '${req.method}' Not Allowed` });
  },
})
  .post(upload.single('image'), (req, res) => {
    res.status(200).json(`${process.env.IMAGE_BASE_PATH}/${req.file.key}`);
  });

export const config = {
  api: {
    bodyParser: false,
  },
};

export default authMiddleware(handler, T.USER_ROLE.ADMIN);
