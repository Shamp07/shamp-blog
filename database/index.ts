import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient, QueryCommand, QueryCommandInput, UpdateCommand, UpdateCommandInput,
} from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
});

const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: { removeUndefinedValues: true },
});

async function query<T>(input: QueryCommandInput) {
  const { Items = [], LastEvaluatedKey } = await docClient.send(
    new QueryCommand(input),
  );
  return { items: Items as T[], lastKey: LastEvaluatedKey };
}

async function update<T>(input: UpdateCommandInput) {
  const { Attributes } = await docClient.send(new UpdateCommand(input));
  return Attributes as T | undefined;
}

export {
  query,
  update,
};
