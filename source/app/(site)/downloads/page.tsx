import type { Metadata } from 'next';
import { FileText, Download, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { getResources } from '@/lib/db';
import { PageIntro } from '@/components/ui';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '资料下载', description: '下载岚穗茶序产品风味手册与企业合作沟通资料，了解系列与合作流程。' };
export default function Downloads() { const resources = getResources(); return <><PageIntro crumb="资料下载" title="产品手册与合作资料">产品手册 3 页，合作清单 2 页；包含规格、冲泡建议与选样流程，均为演示 PDF。</PageIntro><section className="container download-section"><div className="download-note"><FileText size={28} strokeWidth={1.2}/><div><h2>岚穗资料室</h2><p>以下资料均为作品集演示文件，支持直接下载，无需注册。</p></div><span>PDF 文档</span></div><div className="download-list">{resources.map(r => <div className="download-item" key={r.id}><FileText size={32} strokeWidth={1}/><div><h3>{r.title}</h3><p>{r.description}</p><small>{r.size} <span>/</span> 更新于 {r.created_at.slice(0,10).replaceAll('-','.')}</small></div><a href={r.file} download className="download-button" aria-label={`下载${r.title}`}><Download size={18}/><span>下载资料</span></a></div>)}</div>{!resources.length && <div className="empty-state"><h2>资料正在整理中</h2><p>可以先通过联系页告诉我们想了解的内容。</p></div>}<div className="download-help"><span>没有找到需要的资料？</span><Link href="/contact" className="text-link">告诉我们你的需求 <ArrowUpRight size={18}/></Link></div></section></>; }
