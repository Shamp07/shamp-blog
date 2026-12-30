import { createHmac } from 'crypto';
import { IncomingMessage } from 'http';

// 화면까지 실행하는 검색엔진 수집기, 링크 미리보기, 자동화 도구. CUBOT은 휴대폰 이름이라 뺀다.
const BOT_PATTERN =
  /(?<!cu)bot|crawl|spider|slurp|yeti|preview|scrap|facebookexternalhit|google-|lighthouse|headless|curl|wget|python|axios|node/i;

const getUserAgent = ({ headers }: IncomingMessage) => headers['user-agent'] ?? '';

// Vercel이 채워 주는 값이라 방문자가 바꿀 수 없다. 로컬에는 없으므로 연결된 주소를 쓴다.
const getIp = ({ headers, socket }: IncomingMessage) =>
  String(headers['x-real-ip'] ?? socket.remoteAddress ?? '');

export const isBot = (request: IncomingMessage) => {
  const userAgent = getUserAgent(request);
  return !userAgent || BOT_PATTERN.test(userAgent);
};

// IP를 그대로 저장하지 않으려고 비밀 키로 해시한다. 글 id를 섞어 어떤 글들을 읽었는지도 이어 볼 수 없게 한다.
export const getViewId = (request: IncomingMessage, postId: string, secret: string) =>
  createHmac('sha256', secret)
    .update(JSON.stringify(['post-view', postId, getIp(request), getUserAgent(request)]))
    .digest('base64url');
