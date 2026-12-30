import {
  ConditionalCheckFailedException,
  DynamoDBClient,
  TransactionCanceledException,
} from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  GetCommandInput,
  PutCommand,
  PutCommandInput,
  QueryCommand,
  QueryCommandInput,
  ScanCommand,
  ScanCommandInput,
  TransactWriteCommand,
  TransactWriteCommandInput,
  UpdateCommand,
  UpdateCommandInput,
} from '@aws-sdk/lib-dynamodb';
import awsCredentials from './credentials';

const client = new DynamoDBClient({ credentials: awsCredentials });

const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: { removeUndefinedValues: true },
});

export const isConditionFailed = (error: unknown) =>
  error instanceof ConditionalCheckFailedException;

export const isTransactionConditionFailed = (error: unknown) =>
  error instanceof TransactionCanceledException &&
  Boolean(error.CancellationReasons?.some(({ Code }) => Code === 'ConditionalCheckFailed'));

export async function query<T>(input: QueryCommandInput) {
  const { Items = [], LastEvaluatedKey } = await docClient.send(new QueryCommand(input));
  return { items: Items as T[], lastKey: LastEvaluatedKey };
}

export async function scan<T>(input: ScanCommandInput) {
  const { Items = [], LastEvaluatedKey } = await docClient.send(new ScanCommand(input));
  return { items: Items as T[], lastKey: LastEvaluatedKey };
}

export async function update<T>(input: UpdateCommandInput) {
  const { Attributes } = await docClient.send(new UpdateCommand(input));
  return Attributes as T | undefined;
}

export async function get<T>(input: GetCommandInput) {
  const { Item } = await docClient.send(new GetCommand(input));
  return Item as T | undefined;
}

export async function transactionWrite(input: TransactWriteCommandInput) {
  await docClient.send(new TransactWriteCommand(input));
}

export async function put(input: PutCommandInput) {
  await docClient.send(new PutCommand(input));
}
