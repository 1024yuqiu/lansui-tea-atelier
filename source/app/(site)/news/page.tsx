import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getNews } from '@/lib/db';
import { PageIntro, ContactBand } from '@/components/ui';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '岚穗记事', description: '岚穗茶序的风味手记、合作动态与品牌茶事。记录一片叶子与日常生活的相遇。' };
export default async function NewsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category = '全部记事' } = await searchParams;
  const articles = getNews().filter(n => category === '全部记事' || n.category === category);
  return <><PageIntro crumb="岚穗记事" title="茶研手记">热泡与冷泡参数、门店选样流程及茶席记录。全部为虚构品牌演示内容。</PageIntro><section className="container"><nav className="tabs news-tabs" aria-label="资讯类别">{['全部记事','茶研手记','合作动态','品牌活动'].map(c => <Link className={c === category ? 'selected' : ''} key={c} href={`/news?category=${encodeURIComponent(c)}`}>{c}</Link>)}</nav><div className="articles-list">{articles.map(n => <Link key={n.id} href={`/news/${n.id}`} className="article-list-item"><img src={n.image} alt={n.title} width="800" height="500"/><div><div className="article-meta"><span>{n.category}</span><time>{n.published_at.replaceAll('-','.')}</time></div><h2>{n.title}</h2><p>{n.summary}</p><span className="text-link">阅读这则记事 <ArrowUpRight size={18}/></span></div></Link>)}</div>{!articles.length && <div className="empty-state"><h2>新的记事正在准备中</h2><Link href="/news" className="text-link">阅读全部记事</Link></div>}</section><ContactBand/></>;
}
