'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { Brand } from './brand';
export default function Login() {
  const [visible,setVisible] = useState(false);
  const [pending,setPending] = useState(false);
  const [error,setError] = useState('');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const result = await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(form))});
      const data = await result.json();
      if (!result.ok) { setError(data.error); setPending(false); return; }
      window.location.href = '/admin';
    } catch { setError('连接未完成，请检查网络后重试。'); setPending(false); }
  }
  return <main className="login-page"><section className="login-visual"><Brand light/><div><h1>产品、资讯与留言，<br/>在这里管理。</h1><p>更新产品规格、编辑资讯正文，<br/>查看留言并记录处理进度。</p></div><small>本站为作品集演示，品牌、产品与数据均为虚构，与任何真实企业无关。</small></section><section className="login-main"><form className="login-form" onSubmit={submit}><span className="quiet-label">岚穗茶序 / 品牌内容管理</span><h2>欢迎回来</h2><p>登录后，继续打理岚穗的内容与合作留言。</p><label>管理账号<input name="username" autoComplete="username" placeholder="请输入管理账号" required maxLength={80}/></label><label>登录密码<div className="password-wrap"><input name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="请输入登录密码" required maxLength={200}/><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? '隐藏密码' : '显示密码'}>{visible ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button" disabled={pending}>{pending ? '正在登录' : '进入内容管理'}{pending ? <LoaderCircle size={17} className="spin"/> : <ArrowRight size={17}/>}</button><Link href="/" className="login-back"><ArrowLeft size={15}/> 回到岚穗官网</Link><small className="login-note">演示账号见项目 README.md。请勿上传真实客户资料。</small></form></section></main>;
}
