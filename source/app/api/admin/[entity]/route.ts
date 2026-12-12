import { NextResponse } from 'next/server';
import { z } from 'zod';
import db from '@/lib/db';
import { isAdmin, sameOrigin } from '@/lib/auth';
import { readMessages } from '@/lib/messages';
const localFile = z.string().max(300).regex(/^\/(images|uploads|downloads)\/[\w.-]+$/);
const imageFile = localFile.refine(v => /\.(svg|jpg|jpeg|png|webp)$/.test(v));
const schemas = {
  products: z.object({ name: z.string().trim().min(1).max(100), subtitle: z.string().max(200), category: z.enum(['原叶茶','茶饮基底','企业礼赠']), origin: z.string().max(100), spec: z.string().max(100), flavor: z.string().max(200), description: z.string().trim().min(1).max(10000), brewing: z.string().max(2000), image: imageFile, color: z.string().regex(/^#[a-fA-F0-9]{6}$/), featured: z.number().int().min(0).max(1) }),
  news: z.object({ title: z.string().trim().min(1).max(200), category: z.enum(['茶研手记','合作动态','品牌活动']), summary: z.string().max(500), content: z.string().trim().min(1).max(50000), image: imageFile, published_at: z.iso.date() }),
  resources: z.object({ title: z.string().trim().min(1).max(200), description: z.string().max(500), file: localFile.refine(v => v.endsWith('.pdf')), size: z.string().max(100) }),
  messages: z.object({ status: z.enum(['待跟进','已处理']) }),
};
type Entity = keyof typeof schemas;
function entityName(value: string): value is Entity { return Object.hasOwn(schemas, value); }
async function authorize(request?: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: '登录已过期，请重新登录。' }, { status: 401 });
  if (request && !sameOrigin(request)) return NextResponse.json({ error: '请求来源不正确。' }, { status: 403 });
}
export async function GET(_: Request, { params }: { params: Promise<{ entity: string }> }) {
  const denied = await authorize(); if (denied) return denied;
  const { entity } = await params;
  if (!entityName(entity)) return NextResponse.json({ error: '内容不存在。' }, { status: 404 });
  return NextResponse.json(entity === 'messages' ? readMessages() : db.prepare(`SELECT * FROM ${entity} ORDER BY id DESC`).all(),{headers:{'Cache-Control':'private, no-store'}});
}
async function save(request: Request, params: Promise<{ entity: string }>, edit: boolean) {
  const denied = await authorize(request); if (denied) return denied;
  const { entity } = await params;
  if (!entityName(entity) || (!edit && entity === 'messages')) return NextResponse.json({ error: '不支持此操作。' }, { status: 400 });
  const body = await request.json().catch(() => null);
  const parsed = schemas[entity].safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: '请检查必填字段、日期和文件格式。' }, { status: 400 });
  const keys = Object.keys(parsed.data);
  const values = Object.values(parsed.data);
  if (edit) {
    const id = z.number().int().positive().safeParse(body.id);
    if (!id.success) return NextResponse.json({ error: '内容编号不正确。' }, { status: 400 });
    const result = db.prepare(`UPDATE ${entity} SET ${keys.map(k => `${k} = ?`).join(',')} WHERE id = ?`).run(...values, id.data);
    if (!result.changes) return NextResponse.json({ error: '内容已不存在，请刷新。' }, { status: 404 });
    return NextResponse.json({ ok: true, id: id.data });
  }
  const result = db.prepare(`INSERT INTO ${entity} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`).run(...values);
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) });
}
export async function POST(request: Request, { params }: { params: Promise<{ entity: string }> }) { return save(request, params, false); }
export async function PATCH(request: Request, { params }: { params: Promise<{ entity: string }> }) { return save(request, params, true); }
export async function DELETE(request: Request, { params }: { params: Promise<{ entity: string }> }) {
  const denied = await authorize(request); if (denied) return denied;
  const { entity } = await params;
  if (!entityName(entity)) return NextResponse.json({ error: '内容不存在。' }, { status: 404 });
  const parsed = z.object({ id: z.number().int().positive() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: '内容编号不正确。' }, { status: 400 });
  const result = db.prepare(`DELETE FROM ${entity} WHERE id = ?`).run(parsed.data.id);
  return NextResponse.json({ ok: !!result.changes });
}
