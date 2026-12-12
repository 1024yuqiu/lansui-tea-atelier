// 在实际页面上复核文字、触控区域与有效背景的 WCAG 对比度。
export async function inspectVisuals(page) {
 return page.evaluate(()=>{
  const scope=document.querySelector('dialog[open]') || document.body;
  const issues=[],pairs=new Map();let textNodes=0,targets=0;
  const rgb=value=>value.match(/[\d.]+/g).map(Number);
  const blend=(top,bottom)=>{const alpha=top[3]??1;return top.slice(0,3).map((v,i)=>v*alpha+bottom[i]*(1-alpha));};
  const luminance=channels=>channels.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((v,n,i)=>v+n*[.2126,.7152,.0722][i],0);
  const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  const visible=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&r.right>0&&s.visibility!=='hidden'&&s.display!=='none'&&Number(s.opacity)>0;};
  const name=el=>`${el.tagName.toLowerCase()}${el.className&&typeof el.className==='string'?'.'+el.className.trim().split(/\s+/).join('.'):''}`;
  const background=el=>{const layers=[];for(let p=el;p;p=p.parentElement){const c=rgb(getComputedStyle(p).backgroundColor);layers.push(c);if(c[3]===1)break;}return layers.reverse().reduce((bg,c)=>blend(c,bg),[255,255,255]);};
  const check=(el,text,placeholder=false)=>{
   const s=placeholder?getComputedStyle(el,'::placeholder'):getComputedStyle(el);const fg=rgb(s.color);const bg=background(el);const color=blend(fg,bg);const ratio=contrast(color,bg);const size=parseFloat(s.fontSize);
   // 手机后台操作项使用 SVG 图标，font-size:0 的文本仅作为可访问名称。
   if(size===0&&el.querySelector('svg'))return;
   textNodes++;
   const key=`${color.map(Math.round).join(',')} / ${bg.map(Math.round).join(',')}`;
   if(!pairs.has(key))pairs.set(key,{foreground:color.map(Math.round),background:bg.map(Math.round),ratio:Number(ratio.toFixed(3)),sample:text.slice(0,45)});
   if(ratio<4.5-.001)issues.push({kind:'contrast',element:name(el),text:text.slice(0,55),ratio:Number(ratio.toFixed(3))});
   if(size<12)issues.push({kind:'small-text',element:name(el),text:text.slice(0,55),size});
  };
  const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){const n=walker.currentNode,e=n.parentElement;if(n.textContent.trim()&&visible(e)&&!['SCRIPT','STYLE','TITLE','OPTION'].includes(e.tagName)&&!e.closest('svg'))check(e,n.textContent.trim());}
  for(const el of scope.querySelectorAll('input,textarea'))if(visible(el)){if(el.placeholder)check(el,el.placeholder,true);if(el.value&&!['password','checkbox','hidden','radio'].includes(el.type))check(el,el.value);}
  for(const el of scope.querySelectorAll('a,button,input:not([type=hidden]),textarea,select')){
   if(!visible(el)||el.closest('.honey-field'))continue;
   let target=el;
   if(['checkbox','radio'].includes(el.type))target=el.closest('label')||el;
   const r=target.getBoundingClientRect();targets++;
   if(r.width<43.99||r.height<43.99)issues.push({kind:'touch-target',element:name(el),text:(el.textContent||el.getAttribute('aria-label')||el.name||'').trim().slice(0,45),width:Math.round(r.width),height:Math.round(r.height)});
  }
  const bodyMinimum=innerWidth<=720?14:15;
  for(const el of scope.querySelectorAll('.hero-copy>p,.story-copy>p,.partnership-copy>p,.partnership-options p,.featured-article>p,.article-list-item p,.article-detail>header>p,.about-story p,.values-grid p,.spaces p,.page-intro>p,.detail-description,.policy-page p,.markdown>p,.contact-success p,.contact-form label:not(.consent),.admin-welcome p,.admin-heading p,.admin-message>p')){
   if(visible(el)&&parseFloat(getComputedStyle(el).fontSize)<bodyMinimum)issues.push({kind:'body-text',element:name(el),size:parseFloat(getComputedStyle(el).fontSize),minimum:bodyMinimum});
  }
  return {textNodes,targets,minimumRatio:Math.min(...[...pairs.values()].map(p=>p.ratio)),pairs:[...pairs.values()],issues};
 });
}
