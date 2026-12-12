import db from './db';
import type { Message } from './types';
export function purgeExpiredMessages() { db.prepare("DELETE FROM messages WHERE created_at < datetime('now','-30 days')").run(); }
export function maskPhone(phone:string) { const digits=phone.replace(/\D/g,''); return digits ? `${digits.slice(0,3)}****${digits.slice(-4)}` : ''; }
export function readMessages() { purgeExpiredMessages(); return (db.prepare('SELECT * FROM messages ORDER BY id DESC').all() as Message[]).map(m => ({...m,phone:maskPhone(m.phone)})); }
