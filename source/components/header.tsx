// Motion Prompt #149 · MIT License (c) 2026 Shohei Ohtaki · https://showheyohtaki.github.io/motion-prompt/#149
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { Brand } from './brand';
const links = [['/','首页'],['/about','关于岚穗'],['/products','茶与产品'],['/news','岚穗记事'],['/downloads','资料下载']];
export default function Header() {
  const [open,setOpen] = useState(false);
  const [hidden,setHidden] = useState(false);
  const [scrolled,setScrolled] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  useEffect(() => {
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    let previous=window.scrollY;
    const scroll=() => {
      const current=Math.max(0,window.scrollY);
      setScrolled(current>30);
      if(current!==previous) setHidden(!reduced.matches && !open && current>100 && current>previous);
      previous=current;
    };
    const show=() => setHidden(false);
    window.addEventListener('scroll',scroll,{passive:true});
    reduced.addEventListener('change',show);
    return () => { window.removeEventListener('scroll',scroll); reduced.removeEventListener('change',show); };
  },[open,path]);
  return <header className={`site-header${hidden && !open ? ' is-hidden' : ''}${scrolled ? ' is-scrolled' : ''}`} onFocusCapture={() => setHidden(false)}><div className="header-inner"><Brand /><nav className="desktop-nav" aria-label="主导航">{links.map(([url,label]) => <Link href={url} key={url} className={(url === '/' ? path === '/' : path.startsWith(url)) ? 'active' : ''}>{label}</Link>)}</nav><Link href="/contact" className="header-contact">与岚穗合作 <ArrowUpRight size={15}/></Link><button className="mobile-toggle icon-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? '关闭导航' : '打开导航'}>{open ? <X/> : <Menu/>}</button></div>{open && <nav id="mobile-nav" className="mobile-nav" aria-label="手机导航">{[...links,['/contact','与岚穗合作']].map(([url,label]) => <Link key={url} href={url} onClick={() => setOpen(false)}>{label}<ArrowUpRight size={18}/></Link>)}<p>原叶茶与门店茶底 · 虚构品牌演示</p></nav>}</header>;
}
