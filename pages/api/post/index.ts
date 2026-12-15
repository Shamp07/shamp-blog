// import { NextApiRequest, NextApiResponse } from 'next';
// import { marked } from 'marked';
// import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
// import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';

// import { docClient } from '@database';
// import authMiddleware from '@middleware/auth';
// import cors from '@middleware/cors';
// import * as T from '@types';
// import { renderPlain, getImagePath } from '@utilities/marked';
// import titleURLParser from '@utilities/parser';

// const handler = async (request: T.NextApiRequestToken, response: NextApiResponse) => {
//   await cors(request, response);

//   if (request.method === T.RequestMethod.POST) {
//     await authMiddleware(addPost, T.Auth.ADMIN)(request, response);
//   } else if (request.method === T.RequestMethod.GET) {
//     await getPost(request, response);
//   } else if (request.method === T.RequestMethod.PUT) {
//     await authMiddleware(modifyPost, T.Auth.ADMIN)(request, response);
//   } else if (request.method === T.RequestMethod.DELETE) {
//     await authMiddleware(deletePost, T.Auth.ADMIN)(request, response);
//   }
// };

// const generateRandomString = () => Math.random().toString(36).substring(2, 11);

// const generateUniqueTitleId = (result: QueryResult, parsedTitle: string): string => {
//   if (result.rows.length === 0) return parsedTitle;

//   const generatedTitleId = `${parsedTitle}-${generateRandomString()}`;
//   if (result.rows.find((row) => row.titleId !== generatedTitleId)) return generatedTitleId;

//   return generateUniqueTitleId(result, parsedTitle);
// };

// const addPost = async (request: NextApiRequest, response: NextApiResponse) => {
//   const {
//     title, tags, content, isTemporary,
//   } = request.body;

//   const parsedTitle = titleURLParser(title);
//   const postTitleIdResult = await database.query(SELECT_POST_TITLE_ID, [parsedTitle]);
//   const titleId = generateUniqueTitleId(postTitleIdResult, parsedTitle);

//   await database.query(INSERT_POST, [
//     tags,
//     title,
//     titleId,
//     content,
//     marked(
//       content,
//       {
//         renderer: renderPlain(),
//       },
//     ).substring(0, 500),
//     getImagePath(content),
//     isTemporary,
//   ]);

//   response.status(200).json({
//     success: true,
//   });
// };

// const getPost = async (request: NextApiRequest, response: NextApiResponse) => {
//   const { postId } = request.query;

//   try {
//     const { Attributes } = await docClient.send(
//       new UpdateCommand({
//         TableName: 'blog-post',
//         Key: { id: postId },
//         UpdateExpression: 'ADD viewCount :one',
//         ConditionExpression: 'attribute_exists(id) AND postStatus = :published',
//         ExpressionAttributeValues: { ':one': 1, ':published': 'PUBLISHED' },
//         ReturnValues: 'ALL_NEW',
//       }),
//     );

//     return response.json({ success: true, result: Attributes });
//   } catch (error) {
//     if (error instanceof ConditionalCheckFailedException) {
//       return response.json({ success: true, result: null });
//     }
//     throw error;
//   }
// };

// const modifyPost = async (request: NextApiRequest, response: NextApiResponse) => {
//   const {
//     id, tags, title, content,
//     isTemporary,
//   } = request.body;

//   await database.query(UPDATE_POST, [
//     tags,
//     title,
//     content,
//     id,
//     marked(
//       content,
//       {
//         renderer: renderPlain(),
//       },
//     ).substring(0, 500),
//     getImagePath(content),
//     isTemporary,
//   ]);

//   response.json({
//     success: true,
//   });
// };

// const deletePost = async (request: NextApiRequest, response: NextApiResponse) => {
//   const { id } = request.query;

//   await database.query(DELETE_POST, [id]);

//   response.json({
//     success: true,
//   });
// };

// export default handler;

export {};
