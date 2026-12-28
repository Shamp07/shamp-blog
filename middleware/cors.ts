import Cors from 'cors';
import { NextApiRequest, NextApiResponse } from 'next';

const initMiddleware =
  (middleware: ReturnType<typeof Cors>) => (req: NextApiRequest, res: NextApiResponse) =>
    new Promise((resolve, reject) => {
      middleware(req, res, (result: unknown) => {
        if (result instanceof Error) {
          return reject(result);
        }
        return resolve(result);
      });
    });

const cors = initMiddleware(
  Cors({
    origin: 'https://shamp.kr',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  }),
);

export default cors;
