'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, useCallback } from 'react';
import { LayoutDashboard, Leaf, BookOpen, MessageSquare, FolderOpen, ArrowUpRight, LogOut, Plus, Search, Pencil, Trash2, X, Upload, FileText, Check, LoaderCircle, Inbox, CircleAlert } from 'lucide-react';
import { Brand, MountainMark } from './brand';
import { Markdown } from './ui';
import type { Entity, Product, News, Resource, Message } from '@/lib/types';

type Item = Product | News | Resource | Message;
type Draft = Record<string,string|number>;
const sections = [
  { key:'overview',name:'内容概览',icon:LayoutDashboard },
  { key:'products',name:'茶品管理',icon:Leaf },
  { key:'news',name:'岚穗记事',icon:BookOpen },
  { key:'messages',name:'合作留言',icon:MessageSquare },
  { key:'resources',name:'资料管理',icon:FolderOpen },
];
const copy: Record<string,[string,string,string]> = {
  overview:['今日岚穗','以下为演示数据，让品牌的每一份表达都有条不紊。',''],
  products:['茶品管理','维护产品风味、规格与展示图片。保存后官网即时更新。','添加茶品'],
  news:['岚穗记事','记录茶的风味、品牌活动与合作动态。','新建记事'],
  messages:['合作留言','查看演示留言，标记处理进度或删除记录。',''],
  resources:['资料管理','整理可供访客下载的产品与合作资料。','上传资料'],
};
const initialDraft = (entity: Entity): Draft => {
  if (entity === 'products') return {name:'',subtitle:'',category:'原叶茶',origin:'',spec:'',flavor:'',description:'',brewing:'',image:'/images/product-green.svg',color:'#dce2cf',featured:0};
  if (entity === 'news') return {title:'',category:'茶研手记',summary:'',content:'',image:'/images/tea-ritual.svg',published_at:new Date().toISOString().slice(0,10)};
  return {title:'',description:'',file:'',size:''};
};
function Dialog({ title, children, close, confirm = false }: { title: string; children: React.ReactNode; close: () => void; confirm?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const node = ref.current!; node.showModal(); const previous = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = previous; }; },[]);
  return <dialog className={`editor-dialog ${confirm ? 'confirm-dialog' : ''}`} ref={ref} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close(); }}>{confirm ? <h2 id="dialog-title">{title}</h2> : <div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="icon-button" aria-label="关闭编辑" onClick={close}><X size={20}/></button></div>}{children}</dialog>;
}
export default function Admin({ section, requirePasswordChange }: { section: string; requirePasswordChange: boolean }) {
  const [passwordOpen,setPasswordOpen]=useState(false);
  const [needsChange,setNeedsChange]=useState(requirePasswordChange);
  const [data,setData] = useState<Record<Entity,Item[]>>({products:[],news:[],resources:[],messages:[]});
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [query,setQuery] = useState('');
  const [editor,setEditor] = useState<{entity:Entity;item?:Item}|null>(null);
  const [deleting,setDeleting] = useState<{entity:Entity;item:Item}|null>(null);
  const [deletePending,setDeletePending] = useState(false);
  const [toast,setToast] = useState<{text:string;error?:boolean}|null>(null);
  const [messageFilter,setMessageFilter] = useState('全部留言');
  const notify = useCallback((text:string,error=false) => setToast({text,error}),[]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null),4000); return () => clearTimeout(timer); },[toast]);
  useEffect(() => { setQuery(''); },[section]);
  const load = useCallback(async () => {
    setError('');
    try {
      const entities:Entity[] = ['products','news','resources','messages'];
      const responses = await Promise.all(entities.map(entity => fetch(`/api/admin/${entity}`,{cache:'no-store'})));
      if (responses.some(r => r.status === 401)) { window.location.href = '/admin'; return; }
      if (responses.some(r => !r.ok)) throw new Error('读取失败');
      const values = await Promise.all(responses.map(r => r.json()));
      setData(Object.fromEntries(entities.map((entity,i) => [entity,values[i]])) as Record<Entity,Item[]>);
    } catch { setError('内容暂时没能读取，请检查连接后重新加载。'); }
    setLoading(false);
  },[]);
  useEffect(() => { void load(); },[load]);
  async function logout() {
    try { const r = await fetch('/api/auth',{method:'DELETE'}); if (!r.ok) throw new Error(); window.location.href='/admin'; }
    catch { notify('退出未完成，请检查连接后重试。',true); }
  }
  async function remove() {
    if (!deleting) return;
    setDeletePending(true);
    try {
      const response = await fetch(`/api/admin/${deleting.entity}`,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:deleting.item.id})});
      const result = await response.json();
      if (!response.ok) { notify(result.error,true); setDeletePending(false); return; }
      setDeleting(null); notify('内容已删除'); await load();
    } catch { notify('删除未完成，请检查网络后重试。',true); }
    setDeletePending(false);
  }
  async function updateMessage(message: Message) {
    const status = message.status === '待跟进' ? '已处理' : '待跟进';
    try {
      const response = await fetch('/api/admin/messages',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:message.id,status})});
      const result = await response.json();
      if (!response.ok) { notify(result.error,true); return; }
      notify(`留言已标记为${status}`); await load();
    } catch { notify('状态更新未完成，请重试。',true); }
  }
  const entity = section as Entity;
  const items = (data[entity] || []).filter(item => Object.values(item).join(' ').toLowerCase().includes(query.toLowerCase())).filter(item => section !== 'messages' || messageFilter === '全部留言' || (item as Message).status === messageFilter);
  const messages = data.messages as Message[];
  const [title,description,action] = copy[section];
  function messageCard(message:Message) {
    return <div key={message.id} className="admin-message"><div className="admin-message-top"><h3>{message.name}</h3><div><span className={`admin-badge ${message.status === '待跟进' ? 'pending' : ''}`}>{message.status}</span><button className="icon-button delete-action" aria-label={`删除${message.name}的留言`} onClick={() => setDeleting({entity:'messages',item:message})}><Trash2 size={15}/></button></div></div><div className="admin-message-meta"><span>{message.phone || "\u672a\u63d0\u4f9b\u624b\u673a\u53f7"}</span>{message.email && <a href={`mailto:${message.email}`}>{message.email}</a>}</div><p>{message.message}</p><div className="message-bottom"><time>{message.created_at.slice(0,16)} UTC</time><button className="small-button" onClick={() => updateMessage(message)}>{message.status === '待跟进' ? '标记为已处理' : '恢复待跟进'}</button></div></div>;
  }
  return <div className="admin-shell"><aside className="admin-sidebar"><Brand light/><span className="admin-label">品牌内容工作台</span><nav aria-label="后台导航">{sections.map(({key,name,icon:Icon}) => <Link href={key === 'overview' ? '/admin' : `/admin?section=${key}`} key={key} className={section === key ? 'active' : ''}><Icon size={18}/>{name}</Link>)}</nav><div className="admin-sidebar-bottom"><Link href="/" target="_blank"> <ArrowUpRight size={16}/> 查看品牌官网</Link><PasswordShortcut open={()=>setPasswordOpen(true)}/><button onClick={logout} aria-label="退出登录"><LogOut size={16}/> 退出登录</button><small>岚穗茶序 / 内容管理</small></div></aside><main className="admin-main"><div className="admin-topbar"><span>岚穗茶序 / {title}</span><div className="admin-user"><span>演示管理员</span><span className="admin-avatar">禾</span></div></div><div className="admin-heading"><div><h1>{title}</h1><p>{description}</p></div>{action && <button className="button" onClick={() => setEditor({entity})}><Plus size={17}/>{action}</button>}</div>{needsChange && <SecurityNotice open={()=>setPasswordOpen(true)}/>} {error && <div className="admin-error" role="alert">{error} <button className="small-button" onClick={load}>重新加载</button></div>}
  {section === 'overview' ? <><section className="admin-welcome"><span>产品、资讯、资料与留言 · 演示数据</span><h2>内容管理概览</h2><p>从左侧选择内容类型，新增或修改后可在前台查看。留言仅用于演示，保留 30 天并可提前删除。</p><MountainMark/></section><div className="admin-stats">{[{entity:'products',label:'展示茶品',count:data.products.length,Icon:Leaf},{entity:'news',label:'已发布记事',count:data.news.length,Icon:BookOpen},{entity:'messages',label:'待跟进留言',count:messages.filter(m => m.status === '待跟进').length,Icon:MessageSquare},{entity:'resources',label:'可下载资料',count:data.resources.length,Icon:FolderOpen}].map(({entity,label,count,Icon}) => <Link className="admin-stat" href={`/admin?section=${entity}`} key={entity}><div><span>{label}</span><b>{loading ? '—' : count}</b></div><Icon size={25} strokeWidth={1.3}/></Link>)}</div><section className="admin-panel"><div className="admin-panel-title"><h2>合作留言记录</h2><Link href="/admin?section=messages">查看全部 <ArrowUpRight size={12}/></Link></div>{loading ? <div className="admin-empty">正在整理内容…</div> : messages.length ? messages.slice(0,3).map(messageCard) : <Empty title="暂无合作留言" text="访客在联系页填写的需求，会出现在这里。"/>}</section><section className="admin-panel"><div className="admin-panel-title"><h2>已发布的岚穗记事</h2><Link href="/admin?section=news">管理记事 <ArrowUpRight size={12}/></Link></div>{(data.news as News[]).slice(0,3).map(n => <div className="admin-list-item news-item" key={n.id}><img src={n.image} alt=""/><div className="admin-list-info"><h3>{n.title}</h3><p><span>{n.category}</span><span>{n.published_at}</span></p></div><button className="icon-button" aria-label={`编辑${n.title}`} onClick={() => setEditor({entity:'news',item:n})}><Pencil size={16}/></button></div>)}</section></> : <section className="admin-panel"><div className="admin-toolbar"><div className="search-form"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={section === 'messages' ? '查找联系人或需求' : '查找名称或内容'} aria-label="搜索后台内容"/></div>{section === 'messages' ? <select className="small-button" aria-label="留言状态筛选" value={messageFilter} onChange={e => setMessageFilter(e.target.value)}>{['全部留言','待跟进','已处理'].map(v => <option key={v}>{v}</option>)}</select> : <span>共 {items.length} 项内容</span>}</div>{loading ? <div className="admin-empty">正在整理内容…</div> : !items.length ? <Empty title={query ? '没有找到相关内容' : '这里暂时没有内容'} text={query ? '试试其他关键词，或清空搜索条件。' : section === 'messages' ? '联系页提交的需求会自动出现在这里。' : '点击右上方按钮，添加演示内容。'}/> : items.map(item => {
    if (section === 'messages') return messageCard(item as Message);
    const name = 'name' in item ? item.name : 'title' in item ? item.title : '';
    return <div className={`admin-list-item ${section === 'news' ? 'news-item' : ''}`} key={item.id}>{'image' in item ? <img src={item.image} alt=""/> : <FileText size={35} strokeWidth={1} className="muted"/>}<div className="admin-list-info"><h3>{name}</h3><p>{'category' in item && <span>{item.category}</span>}{'spec' in item && <span>{item.spec}</span>}{'published_at' in item && <span>{item.published_at}</span>}{'size' in item && <span>{item.size}</span>}{'description' in item && section === 'resources' && <span>{item.description}</span>}</p>{section === 'products' && 'origin' in item && <small>{item.origin}</small>}</div>{section === 'products' && 'featured' in item && Boolean(item.featured) && <span className="admin-badge">首页精选</span>}<div className="admin-item-actions">{section !== 'resources' ? <Link href={`/${section}/${item.id}`} target="_blank" className="icon-button" aria-label={`预览${name}`}><ArrowUpRight size={16}/></Link> : <a href={(item as Resource).file} download className="icon-button" aria-label={`下载${name}`}><ArrowUpRight size={16}/></a>}<button className="icon-button" aria-label={`编辑${name}`} onClick={() => setEditor({entity,item})}><Pencil size={16}/></button><button className="icon-button delete-action" aria-label={`删除${name}`} onClick={() => setDeleting({entity,item})}><Trash2 size={16}/></button></div></div>;
  })}</section>}
  <p className="admin-footnote">本站为作品集演示，品牌、产品与数据均为虚构，与任何真实企业无关。</p></main>{passwordOpen && <PasswordEditor close={()=>setPasswordOpen(false)} saved={()=>{setPasswordOpen(false);setNeedsChange(false);notify("\u5bc6\u7801\u5df2\u66f4\u65b0");}}/>}{toast && <div className={`toast ${toast.error ? 'error' : ''}`} role="status">{toast.error ? <CircleAlert size={16}/> : <Check size={16}/>} {toast.text}</div>}{editor && <Editor key={`${editor.entity}-${editor.item?.id || 'new'}`} entity={editor.entity} item={editor.item} close={() => setEditor(null)} saved={() => { setEditor(null); notify('内容已保存，官网已更新'); void load(); }}/>} {deleting && <Dialog title="确定删除这份内容？" close={() => !deletePending && setDeleting(null)} confirm><p>“{'name' in deleting.item ? deleting.item.name : 'title' in deleting.item ? deleting.item.title : '这份内容'}”删除后将从列表移除，无法撤销。已上传文件会保留，请按需清理。</p><div className="dialog-actions"><button className="button secondary" onClick={() => setDeleting(null)} disabled={deletePending}>保留内容</button><button className="button" onClick={remove} disabled={deletePending}>{deletePending ? '正在删除' : '确认删除'}</button></div></Dialog>}</div>;
}
function Empty({title,text}:{title:string;text:string}) { return <div className="admin-empty"><Inbox size={32} strokeWidth={1}/><h3>{title}</h3><p>{text}</p></div>; }
function SecurityNotice({open}:{open:()=>void}) {return <div className="admin-security-notice"><div><b>首次登录，请修改演示密码</b><p>当前使用公开演示凭据，公开部署前请设置自己的密码。</p></div><button className="small-button" onClick={open}>现在修改</button></div>;}
function PasswordShortcut({open}:{open:()=>void}) {return <button onClick={open} aria-label="修改登录密码"><Pencil size={16}/> 修改登录密码</button>;}
function PasswordEditor({close,saved}:{close:()=>void;saved:()=>void}) {
  const [pending,setPending]=useState(false);const [error,setError]=useState('');
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setError('');const data=Object.fromEntries(new FormData(event.currentTarget));
    if(data.newPassword!==data.confirmPassword){setError('两次新密码不一致，请重新输入。');return;}
    setPending(true);
    try{const r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await r.json();if(!r.ok){setError(result.error);setPending(false);return;}saved();}
    catch{setError('密码修改未完成，请检查连接后重试。');setPending(false);}
  }
  return <Dialog title="修改登录密码" close={()=>!pending&&close()}><form className="editor-form" onSubmit={submit}><label>当前密码<input type="password" name="currentPassword" autoComplete="current-password" required maxLength={100}/></label><label>新密码<input type="password" name="newPassword" autoComplete="new-password" required minLength={12} maxLength={72}/></label><p className="editor-help">至少 12 个字符，长度不超过 72 字节。请使用独立密码。</p><label>再次输入新密码<input type="password" name="confirmPassword" autoComplete="new-password" required minLength={12} maxLength={72}/></label>{error&&<p className="form-error" role="alert">{error}</p>}<div className="dialog-actions"><button type="button" className="button secondary" onClick={close} disabled={pending}>取消</button><button className="button" disabled={pending}>{pending?'正在修改':'保存新密码'}</button></div></form></Dialog>;
}
function Editor({entity,item,close,saved}:{entity:Entity;item?:Item;close:()=>void;saved:()=>void}) {
  const [draft,setDraft] = useState<Draft>(item ? {...item} as unknown as Draft : initialDraft(entity));
  const [pending,setPending] = useState(false);
  const [uploading,setUploading] = useState(false);
  const [error,setError] = useState('');
  const [preview,setPreview] = useState(false);
  function set(key:string,value:string|number) { setDraft(current => ({...current,[key]:value})); }
  const title = `${item ? '编辑' : '添加'}${entity === 'products' ? '茶品' : entity === 'news' ? '记事' : '资料'}`;
  async function upload(event:React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    if (entity === 'resources' ? file.type !== 'application/pdf' : !['image/jpeg','image/png','image/webp'].includes(file.type)) { setError(entity === 'resources' ? '请选择 PDF 文件。' : '请选择 JPG、PNG 或 WebP 图片。'); return; }
    setUploading(true); setError('');
    const body = new FormData(); body.set('file',file);
    try {
      const response = await fetch('/api/upload',{method:'POST',body});
      const result = await response.json();
      if (!response.ok) { setError(result.error); setUploading(false); return; }
      setDraft(current => ({...current,[entity === 'resources' ? 'file' : 'image']:result.path,...(entity === 'resources' ? {size:`PDF · ${result.size}`} : {})}));
    } catch { setError('上传未完成，请检查连接后重新选择文件。'); }
    setUploading(false);
  }
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    if (entity === 'resources' && !draft.file) { setError('请先上传 PDF 文件，再保存资料。'); return; }
    setPending(true);
    try {
      const result = await fetch(`/api/admin/${entity}`,{method:item ? 'PATCH' : 'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft)});
      const data = await result.json();
      if (!result.ok) { setError(data.error); setPending(false); return; }
      saved();
    } catch { setError('保存未完成，请检查连接后重试。已填写内容会保留。'); setPending(false); }
  }
  function field(key:string,label:string,options:{required?:boolean;type?:string;wide?:boolean;max?:number;textarea?:boolean} = {}) {
    return <label className={options.wide ? 'wide' : ''} key={key}>{label}{options.required ? ' *' : ''}{options.textarea ? <textarea value={draft[key] || ''} onChange={e => set(key,e.target.value)} required={options.required} maxLength={options.max || 10000} rows={4}/> : <input type={options.type || 'text'} value={draft[key] || ''} onChange={e => set(key,e.target.value)} required={options.required} maxLength={options.max || 200}/>}</label>;
  }
  return <Dialog title={title} close={() => !pending && !uploading && close()}><form className="editor-form" onSubmit={submit}><div className="form-grid">{entity === 'products' ? <>{field('name','产品名称',{required:true,max:100})}<label>产品类别<select value={draft.category} onChange={e => set('category',e.target.value)}>{['原叶茶','茶饮基底','企业礼赠'].map(v => <option key={v}>{v}</option>)}</select></label>{field('subtitle','一句话介绍',{wide:true})}{field('origin','产区示意',{max:100})}{field('spec','包装规格',{max:100})}{field('flavor','风味关键词')}{field('color','展示底色',{type:'color'})}{field('description','产品介绍',{required:true,wide:true,textarea:true})}{field('brewing','冲泡建议',{wide:true,textarea:true,max:2000})}</> : entity === 'news' ? <>{field('title','记事标题',{required:true,wide:true})}<label>记事类别<select value={draft.category} onChange={e => set('category',e.target.value)}>{['茶研手记','合作动态','品牌活动'].map(v => <option key={v}>{v}</option>)}</select></label>{field('published_at','展示日期',{required:true,type:'date'})}{field('summary','内容摘要',{wide:true,textarea:true,max:500})}</> : <>{field('title','资料名称',{required:true,wide:true})}{field('description','资料说明',{wide:true,textarea:true,max:500})}</>}</div><div className="upload-field"><span>{entity === 'resources' ? '资料文件 *' : '展示图片'}</span><div className="upload-box">{entity !== 'resources' && draft.image ? <img src={String(draft.image)} alt="封面预览"/> : <div className="upload-placeholder"><Upload size={25} strokeWidth={1}/></div>}<div className="upload-control"><p>{uploading ? '正在上传，请稍候…' : entity === 'resources' ? '上传 PDF，不超过 10 MB' : '更换图片：JPG / PNG / WebP，不超过 10 MB'}</p><input type="file" aria-label={entity === 'resources' ? '上传 PDF 资料' : '上传封面图片'} accept={entity === 'resources' ? '.pdf' : '.jpg,.jpeg,.png,.webp'} onChange={upload} disabled={uploading || pending}/><small>{entity === 'resources' ? String(draft.file || '尚未选择文件') : '图片将随内容保存后显示在官网。'}</small></div></div></div>{entity === 'products' && <label className="editor-switch"><input type="checkbox" checked={Boolean(draft.featured)} onChange={e => set('featured',e.target.checked ? 1 : 0)}/> 在首页精选中展示（首页展示上限为 4 款）</label>}{entity === 'news' && <><div className="markdown-tabs"><button type="button" className={!preview ? 'active' : ''} onClick={() => setPreview(false)}>编辑正文</button><button type="button" className={preview ? 'active' : ''} onClick={() => setPreview(true)}>阅读预览</button></div>{preview ? <div className="preview-box"><Markdown text={String(draft.content || '还没有正文，切换到编辑开始记录。')}/></div> : <label>记事正文 *<textarea className="markdown-editor" aria-label="记事正文" value={draft.content || ''} onChange={e => set('content',e.target.value)} required maxLength={50000} placeholder={'## 一个小标题\n\n在这里记录岚穗的故事。\n\n- 一条记录\n\n> 一段引用'} rows={12}/></label>}<p className="editor-help">支持 Markdown：# 标题、## 小标题、- 列表、&gt; 引用、**粗体**。段落间请留空行。</p></>}{error && <div className="form-error" role="alert">{error}</div>}<div className="dialog-actions"><button type="button" className="button secondary" onClick={close} disabled={pending || uploading}>取消</button><button className="button" disabled={pending || uploading}>{pending ? <><LoaderCircle size={15} className="spin"/>正在保存</> : <><Check size={15}/>保存内容</>}</button></div></form></Dialog>;
}
