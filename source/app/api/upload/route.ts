import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { isAdmin, sameOrigin } from '@/lib/auth';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: '请先登录。' }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: '请求来源不正确。' }, { status: 403 });
  if (Number(request.headers.get('content-length')) > 11 * 1024 * 1024) return NextResponse.json({ error: '文件请控制在 10 MB 以内。' }, { status: 413 });
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File) || !file.size || file.size > 10 * 1024 * 1024) return NextResponse.json({ error: '请选择 10 MB 以内的图片或 PDF。' }, { status: 400 });
  const buffer = Buffer.from(await file.arrayBuffer());
  let extension = '';
  if (buffer.subarray(0,5).toString() === '%PDF-') extension = 'pdf';
  else if (buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) extension = 'png';
  else if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) extension = 'jpg';
  else if (buffer.subarray(0,4).toString() === 'RIFF' && buffer.subarray(8,12).toString() === 'WEBP') extension = 'webp';
  if (!extension) return NextResponse.json({ error: '仅支持 JPG、PNG、WebP 图片或 PDF 文件。' }, { status: 400 });
  const name = `${randomUUID()}.${extension}`;
  await mkdir(path.join(process.cwd(), 'data', 'uploads'), { recursive: true });
  await writeFile(path.join(process.cwd(), 'data', 'uploads', name), buffer);
  return NextResponse.json({ path: `/uploads/${name}`, size: `${(file.size / 1024).toFixed(0)} KB` });
}
