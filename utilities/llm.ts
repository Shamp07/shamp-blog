import Anthropic from '@anthropic-ai/sdk';
import { AnthropicBedrock } from '@anthropic-ai/bedrock-sdk';

import awsCredentials from '@database/credentials';

const { ANTHROPIC_API_KEY } = process.env;
const credentials = awsCredentials;

const MAX_TOKENS = 64_000;

// 재시도까지 합쳐도 함수 최대 실행 시간(300초) 안에 끝나야 실패를 기록할 수 있다.
const options = { timeout: 130_000, maxRetries: 1 };

// API 키가 있으면 Claude API를, 없으면 이미 쓰는 AWS 권한으로 Bedrock을 사용한다.
const createLlm = () => {
  if (ANTHROPIC_API_KEY) {
    return {
      client: new Anthropic({ apiKey: ANTHROPIC_API_KEY, ...options }),
      model: 'claude-haiku-5-5',
    };
  }

  return {
    client: new AnthropicBedrock({
      providerChainResolver: credentials ? async () => credentials : null,
      ...options,
    }),
    // 서울 리전에서는 글로벌 추론 프로필로만 부를 수 있다.
    model: 'global.anthropic.claude-haiku-5-5',
  };
};

export const askLlm = async (system: string, prompt: string) => {
  const { client, model } = createLlm();
  const { content, stop_reason: stopReason } = await client.messages.create({
    model,
    max_tokens: MAX_TOKENS,
    system,
    messages: [{ role: 'user', content: prompt }],
  });

  if (stopReason !== 'end_turn') throw new Error(`LLM 응답이 끝까지 오지 않음: ${stopReason}`);

  return content.map((block) => (block.type === 'text' ? block.text : '')).join('');
};
