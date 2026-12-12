// Motion Prompt #074 · MIT License (c) 2026 Shohei Ohtaki · https://showheyohtaki.github.io/motion-prompt/#074
'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
export default function ScrollReveal() {
  const path=usePathname();
  useEffect(() => {
    const main=document.getElementById('main')!;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const selector='h2,.product-card,.news-row,.featured-article,.article-list-item,.download-item,.values-grid>div,.partnership-options>a';
    const seen=new WeakSet<Element>();
    const observer=new IntersectionObserver(entries => {
      for(const entry of entries) if(entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },{rootMargin:'0px 0px -15% 0px',threshold:0});
    const register=() => {
      for(const element of main.querySelectorAll(selector)) {
        if(seen.has(element) || element.parentElement?.closest(selector)) continue;
        seen.add(element);
        element.classList.add('motion-reveal');
        if(reduced.matches) element.classList.add('is-revealed');
        else observer.observe(element);
      }
    };
    const showAll=() => { if(reduced.matches) { main.querySelectorAll('.motion-reveal').forEach(el => el.classList.add('is-revealed')); observer.disconnect(); } };
    const showFocused=(event:FocusEvent) => { (event.target as Element).closest('.motion-reveal')?.classList.add('is-revealed'); };
    register();
    const changes=new MutationObserver(register);
    changes.observe(main,{childList:true,subtree:true});
    reduced.addEventListener('change',showAll);
    main.addEventListener('focusin',showFocused);
    return () => { observer.disconnect(); changes.disconnect(); reduced.removeEventListener('change',showAll); main.removeEventListener('focusin',showFocused); };
  },[path]);
  return null;
}
