import { awsCredentialsProvider } from '@vercel/oidc-aws-credentials-provider';

const { AWS_ROLE_ARN } = process.env;

// Vercel에서는 OIDC로 IAM Role을 사용하고, 로컬에서는 SDK 기본 체인(AWS_PROFILE)을 사용
export default AWS_ROLE_ARN
  ? awsCredentialsProvider({ roleArn: AWS_ROLE_ARN })
  : undefined;
