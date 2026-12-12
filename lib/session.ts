import { createHmac, timingSafeEqual } from 'crypto';

// 이메일 인증(가입·복구)을 통과한 계정에만 발급하는 무상태 HMAC 세션 토큰.
// user_index를 담아 탈퇴 후 같은 이메일로 재가입해도 이전 토큰은 통과하지 못한다.
export interface SessionPrincipal {
  userIndex: number;
  email: string;
}

function sign(payload: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET is not configured');
  }
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createSessionToken(principal: SessionPrincipal) {
  const payload = Buffer.from(
    JSON.stringify({ u: principal.userIndex, e: principal.email })
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function getSessionPrincipal(req: Request): SessionPrincipal | null {
  const [payload, signature, ...rest] = (req.headers.get('authorization') ?? '')
    .replace(/^Bearer /, '')
    .split('.');
  if (!payload || !signature || rest.length > 0) {
    return null;
  }

  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }

  const { u, e } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  return { userIndex: u, email: e };
}
