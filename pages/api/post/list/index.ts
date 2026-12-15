// import { NextApiRequest, NextApiResponse } from 'next';

// import database from '@database';
// import cors from '@middleware/cors';
// import * as T from '@types';

// const handler = async (request: NextApiRequest, response: NextApiResponse) => {
//   await cors(request, response);
//   if (request.method === T.RequestMethod.GET) {
//     const { rows } = await database.query(SELECT_POST_LIST);

//     response.json({
//       success: true,
//       result: rows,
//     });
//   }
// };

// export default handler;

export {};
