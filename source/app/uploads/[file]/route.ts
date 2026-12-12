import { readFile } from 'node:fs/promises';
import path from 'node:path';
export const dynamic = 'force-dynamic';
const mime: Record<string,string> = { pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',webp:'image/webp' };
export async function GET(_:Request,{params}:{params:Promise<{file:string}>}) {
  const {file} = await params;
  if (!/^[\da-f-]{36}\.(pdf|png|jpg|webp)$/.test(file)) return new Response('文件不存在',{status:404});
  try {
    const buffer = await readFile(path.join(process.cwd(),'data','uploads',file));
    const ext = file.split('.').at(-1)!;
    return new Response(buffer,{headers:{'Content-Type':mime[ext],'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff',...(ext === 'pdf' ? {'Content-Disposition':`attachment; filename="${file}"`} : {})}});
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return new Response('文件不存在',{status:404});
    throw error;
  }
}
