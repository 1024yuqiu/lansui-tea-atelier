import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createHash } from 'node:crypto';
import db from '@/lib/db';
import { cookieName, createSession, credentialsMatch, deleteSession, sameOrigin, secureCookie, sessionDuration } from '@/lib/auth';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: '请求来源不正确，请刷新页面后重试。' }, { status: 403 });
  const input = z.object({ username: z.string().max(80), password: z.string().max(200) }).safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: '请输入账号和密码。' }, { status: 400 });
  db.prepare('DELETE FROM login_attempts WHERE reset_at <= ?').run(Date.now());
  const ip = createHash('sha256').update(request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local').digest('hex');
  const attempt = db.prepare('SELECT attempts,reset_at FROM login_attempts WHERE ip = ?').get(ip) as { attempts: number; reset_at: number } | undefined;
  if (attempt && attempt.reset_at > Date.now() && attempt.attempts >= 8) return NextResponse.json({ error: '尝试次数过多，请 15 分钟后再试。' }, { status: 429 });
  if (!credentialsMatch(input.data.username, input.data.password)) {
    db.prepare('INSERT INTO login_attempts (ip,attempts,reset_at) VALUES (?,1,?) ON CONFLICT(ip) DO UPDATE SET attempts = CASE WHEN reset_at < ? THEN 1 ELSE attempts + 1 END, reset_at = CASE WHEN reset_at < ? THEN excluded.reset_at ELSE reset_at END').run(ip, Date.now() + 900000, Date.now(), Date.now());
    return NextResponse.json({ error: '账号或密码不正确，请检查后重试。' }, { status: 401 });
  }
  db.prepare('DELETE FROM login_attempts WHERE ip = ?').run(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, createSession(), { httpOnly: true, sameSite: 'lax', secure: secureCookie, maxAge: sessionDuration, path: '/' });
  return response;
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: '请求来源不正确。' }, { status: 403 });
  await deleteSession();
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(cookieName);
  return response;
}
