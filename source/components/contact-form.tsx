// Motion Prompt #158 · MIT License (c) 2026 Shohei Ohtaki · https://showheyohtaki.github.io/motion-prompt/#158
// Motion Prompt #160 · MIT License (c) 2026 Shohei Ohtaki · https://showheyohtaki.github.io/motion-prompt/#160
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, LoaderCircle } from 'lucide-react';
export default function ContactForm({interest,product,deletionRequest=false}:{interest?:string;product?:string;deletionRequest?:boolean}) {
  const [status,setStatus]=useState<'idle'|'sending'|'done'|'success'>('idle');
  const [error,setError]=useState('');
  useEffect(() => {
    if(status!=='done') return;
    const timer=setTimeout(() => setStatus('success'),window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700);
    return () => clearTimeout(timer);
  },[status]);
  const initialMessage=deletionRequest ? '申请删除此前提交的演示留言，识别信息为：' : product ? `我想了解「${product}」，需求是：` : interest ? `我想了解${interest}，需求是：` : '';
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setStatus('sending'); setError('');
    const form=new FormData(event.currentTarget);
    try {
      const [result]=await Promise.all([fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(form),consent:form.get('consent') === 'on'})}),new Promise(resolve => setTimeout(resolve,window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300))]);
      const data=await result.json();
      if (!result.ok) {setError(data.error);setStatus('idle');return;}
      setStatus('done');
    } catch {setError('连接未完成，请检查网络后重试。已填写的内容会保留。');setStatus('idle');}
  }
  if(status === 'success') return <div className="contact-success" role="status"><div className="success-icon"><Check size={30}/></div><span className="quiet-label">留言已送达</span><h2>演示留言已保存</h2><p>留言已保存至本站后台，仅用于演示。<br/>留言保留 30 天，超期会按隐私政策清理。</p><Link href="/privacy" className="text-link">了解保存与删除方式</Link><button className="button secondary" onClick={() => setStatus('idle')}>再写一条留言</button></div>;
  return <form className="contact-form" onSubmit={submit}><div className="form-heading"><h2>{deletionRequest ? '申请删除演示留言' : '写下你的合作想法'}</h2><span><i>*</i> 为必填项</span></div><div className="form-grid"><label className="floating-field"><input name="name" autoComplete="off" placeholder="填写一个演示称呼" required maxLength={60}/><span>你的称呼 <i>*</i></span></label><label className="floating-field"><input name="contact" autoComplete="off" placeholder="400-000-0000 或 demo@example.com" required maxLength={150} aria-describedby="contact-help"/><span>手机号或邮箱 <i>*</i></span></label></div><p className="editor-help" id="contact-help">联系方式任选一种即可。请使用虚构资料体验，不填写真实个人或敏感信息。</p><label className="contact-message-label floating-field"><textarea name="message" placeholder={deletionRequest ? '例如：请删除以演示称呼提交的留言' : '例如：想为 3 家门店选一款冷泡茶底，每月约 20 箱'} defaultValue={initialMessage} required minLength={5} maxLength={3000} rows={5} aria-describedby="message-help"/><span>{deletionRequest ? '删除申请说明' : '说说你的需求'} <i>*</i></span></label><p className="editor-help" id="message-help">至少 5 个字。请勿填写身份证、住址等敏感信息。</p><label className="honey-field" aria-hidden="true">网站<input name="website" tabIndex={-1} autoComplete="off"/></label><label className="consent"><input name="consent" type="checkbox" required aria-label="同意隐私政策与用户协议"/><span>我已阅读并同意<Link href="/privacy" target="_blank">《隐私政策》</Link>与<Link href="/terms" target="_blank">《用户协议》</Link>，同意所填信息仅在本项目后台用于演示，可申请删除。</span></label>{error && <p className="form-error" role="alert">{error}</p>}<div className="submit-slot"><button className={`button submit-button is-${status}`} disabled={status !== 'idle'} aria-busy={status === 'sending'} aria-label={status === 'sending' ? '正在提交' : status === 'done' ? '留言已保存' : '发送合作需求'}><span className="submit-idle" aria-hidden="true">发送合作需求 <ArrowRight size={17}/></span><LoaderCircle size={22} className="submit-spinner spin" aria-hidden="true"/><span className="submit-done" aria-hidden="true"><Check size={20}/>已保存</span></button><span className="sr-only" role="status">{status === 'sending' ? '正在提交，请稍候' : status === 'done' ? '演示留言已保存' : ''}</span></div><small className="form-footnote">本站不发送短信或邮件，不向第三方提供留言。</small></form>;
}
