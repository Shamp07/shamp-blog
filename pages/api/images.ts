import { NextApiResponse } from 'next';
import path from 'path';
import {
  DeleteObjectsCommand,
  paginateListObjectsV2,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';

import * as T from '@types';
import authMiddleware from '@middleware/auth';
import awsCredentials from '@database/credentials';
import { getLivePostContents } from '@database/posts';

const IMAGE_PREFIX = 'images/';
const UPLOAD_URL_EXPIRES_IN = 300;
// S3가 한 번에 지울 수 있는 최대 개수
const DELETE_BATCH_SIZE = 1000;

const s3 = new S3Client({
  credentials: awsCredentials,
  // 기본값이면 빈 본문의 체크섬이 주소에 들어가, 실제 파일을 올릴 때 S3가 거절한다.
  requestChecksumCalculation: 'WHEN_REQUIRED',
});

const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  if (request.method === T.RequestMethod.POST) {
    return createUploadUrl(request, response);
  }
  if (request.method === T.RequestMethod.DELETE) {
    return cleanUpImages(response);
  }

  return response.status(405).json({ error: `Method '${request.method}' Not Allowed` });
};

// 파일은 받지 않고 브라우저가 S3에 직접 올릴 주소만 발급한다. Vercel은 4.5MB가 넘는 요청을 받지 않는다.
const createUploadUrl = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
  const { name, type } = request.body ?? {};
  if (typeof name !== 'string' || typeof type !== 'string' || !type.startsWith('image/')) {
    return response.status(400).end();
  }

  const key = `${IMAGE_PREFIX}${uuidv4()}${path.extname(name)}`;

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

const getImageKeys = async () => {
  const keys: string[] = [];
  const pages = paginateListObjectsV2(
    { client: s3 },
    { Bucket: process.env.S3_BUCKET, Prefix: IMAGE_PREFIX },
  );

  for await (const { Contents = [] } of pages) {
    for (const { Key } of Contents) {
      // 콘솔에서 폴더를 만들면 생기는 빈 객체는 이미지가 아니다.
      if (Key && !Key.endsWith('/')) keys.push(Key);
    }
  }

  return keys;
};

const deleteImages = async (keys: string[]): Promise<T.ImageCleanup> => {
  let failedCount = 0;

  for (let i = 0; i < keys.length; i += DELETE_BATCH_SIZE) {
    const batch = keys.slice(i, i + DELETE_BATCH_SIZE);
    // 권한이 없을 때도 요청은 성공하고, 지우지 못한 파일만 Errors에 담겨 온다.
    const { Errors = [] } = await s3.send(
      new DeleteObjectsCommand({
        Bucket: process.env.S3_BUCKET,
        Delete: { Objects: batch.map((Key) => ({ Key })), Quiet: true },
      }),
    );

    if (Errors.length) console.error('이미지 삭제 실패', Errors);
    failedCount += Errors.length;
  }

  return { deletedCount: keys.length - failedCount, failedCount };
};

// 삭제된 글에만 있거나 어느 글에도 없는 이미지를 지운다.
const cleanUpImages = async (response: NextApiResponse) => {
  try {
    // 이미지 목록을 먼저 읽는다. 순서가 반대면 그 사이에 올리고 저장한 이미지까지 지울 수 있다.
    const keys = await getImageKeys();
    const contents = await getLivePostContents();
    const unusedKeys = keys.filter((key) => !contents.some((content) => content.includes(key)));

    return response.status(200).json(await deleteImages(unusedKeys));
  } catch (error) {
    console.error(error);
    return response.status(500).end();
  }
};

export default authMiddleware(handler, T.USER_ROLE.ADMIN);
