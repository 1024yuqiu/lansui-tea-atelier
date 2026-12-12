import { NextResponse } from 'next/server';
import { z } from 'zod';
import db from '@/lib/db';
import { sameOrigin } from '@/lib/auth';
import { purgeExpiredMessages } from '@/lib/messages';
const contact = z.string().trim().max(150).refine(value => (/^[+\d\s()-]{6,30}$/.test(value) && value.replace(/\D/g,'').length >= 6) || z.email().safeParse(value).success);
const schema = z.object({ name:z.string().trim().min(1).max(60),contact,message:z.string().trim().min(5).max(3000),consent:z.literal(true),website:z.string().max(0).default('') });
export async function POST(request:Request) {
  if (!sameOrigin(request)) return NextResponse.json({error:'请求来源不正确，请刷新后重试。'},{status:403});
  const input=schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({error:'请填写称呼、有效手机号或邮箱及至少 5 个字的留言，并勾选同意隐私政策。'},{status:400});
  purgeExpiredMessages();
  const {name,contact,message}=input.data;
  const email=contact.includes('@') ? contact : '';
  const phone=email ? '' : contact;
  const recent=db.prepare("SELECT id FROM messages WHERE (phone = ? AND phone != '' OR email = ? AND email != '') AND created_at > datetime('now','-1 minute')").get(phone,email);
  if (recent) return NextResponse.json({error:'刚刚已收到你的留言，请稍后再提交。'},{status:429});
  db.prepare('INSERT INTO messages (name,phone,email,message) VALUES (?,?,?,?)').run(name,phone,email,message);
  return NextResponse.json({ok:true});
}
