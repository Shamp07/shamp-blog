import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, QueryCommandInput } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
});

export const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: { removeUndefinedValues: true },
});

export async function query<T>(input: QueryCommandInput) {
  const { Items = [], LastEvaluatedKey } = await docClient.send(
    new QueryCommand(input),
  );
  return { items: Items as T[], lastKey: LastEvaluatedKey };
}
