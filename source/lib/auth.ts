import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { hashSync, compareSync } from 'bcryptjs';
import { cookies } from 'next/headers';
import db from './db';

export const cookieName = 'lansui_session';
export const sessionDuration = 60 * 60 * 12;
export const secureCookie = process.env.COOKIE_SECURE === 'true';
function tokenHash(token: string) { return createHash('sha256').update(token).digest('hex'); }
export async function isAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  return Boolean(db.prepare('SELECT token FROM sessions WHERE token = ? AND expires_at > ?').get(tokenHash(token), Date.now()));
}
const setting = (key:string) => (db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as {value:string}|undefined)?.value;
function seedAdmin() {
  if (process.env.ADMIN_PASSWORD) return { hash: hashSync(process.env.ADMIN_PASSWORD,12), changeRequired: '0' };
  const initialPassword = randomBytes(18).toString('base64url');
  console.warn(`[lansui] ADMIN_PASSWORD is not set, so a random initial admin password was generated: ${initialPassword} — sign in as "${process.env.ADMIN_USERNAME || 'admin'}" and change it right away. It is shown only this once and is never stored in plain text.`);
  return { hash: hashSync(initialPassword,12), changeRequired: '1' };
}
db.transaction(() => {
  if (setting('admin_password_hash')) return;
  const seed = seedAdmin();
  db.prepare('INSERT INTO settings (key,value) VALUES (?,?)').run('admin_username',process.env.ADMIN_USERNAME || 'admin');
  db.prepare('INSERT INTO settings (key,value) VALUES (?,?)').run('admin_password_hash',seed.hash);
  db.prepare('INSERT INTO settings (key,value) VALUES (?,?)').run('password_change_required',seed.changeRequired);
}).immediate();
export function credentialsMatch(username: string, password: string) {
  const actualHash = createHash('sha256').update(username).digest();
  const expectedHash = createHash('sha256').update(setting('admin_username')!).digest();
  return timingSafeEqual(actualHash,expectedHash) && compareSync(password,setting('admin_password_hash')!);
}
export function passwordChangeRequired() { return setting('password_change_required') === '1'; }
export function updatePassword(currentPassword:string,newPassword:string) {
  if (!compareSync(currentPassword,setting('admin_password_hash')!)) return false;
  db.transaction(() => {
    db.prepare('UPDATE settings SET value = ? WHERE key = ?').run(hashSync(newPassword,12),'admin_password_hash');
    db.prepare('UPDATE settings SET value = ? WHERE key = ?').run('0','password_change_required');
    db.prepare('DELETE FROM sessions').run();
  })();
  return true;
}
export function createSession() {
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
  const token = randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token,expires_at) VALUES (?,?)').run(tokenHash(token), Date.now() + sessionDuration * 1000);
  return token;
}
export async function deleteSession() {
  const token = (await cookies()).get(cookieName)?.value;
  if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(tokenHash(token));
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host = request.headers.get('host');
  return new URL(origin).host === host;
}
