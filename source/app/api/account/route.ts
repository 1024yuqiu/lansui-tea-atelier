import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdmin,sameOrigin,updatePassword,createSession,cookieName,secureCookie,sessionDuration } from '@/lib/auth';
export async function POST(request:Request) {
  if (!(await isAdmin())) return NextResponse.json({error:'请先登录。'},{status:401});
  if (!sameOrigin(request)) return NextResponse.json({error:'请求来源不正确。'},{status:403});
  const parsed = z.object({currentPassword:z.string().min(1).max(100),newPassword:z.string().min(12).max(72).refine(p=>Buffer.byteLength(p,'utf8')<=72)}).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({error:'请输入当前密码，新密码至少 12 个字符。'},{status:400});
  if (parsed.data.currentPassword === parsed.data.newPassword) return NextResponse.json({error:'请设置与当前不同的新密码。'},{status:400});
  if (!updatePassword(parsed.data.currentPassword,parsed.data.newPassword)) return NextResponse.json({error:'当前密码不正确，请重新输入。'},{status:400});
  const response=NextResponse.json({ok:true});
  response.cookies.set(cookieName,createSession(),{httpOnly:true,sameSite:'lax',secure:secureCookie,maxAge:sessionDuration,path:'/'});
  return response;
}
