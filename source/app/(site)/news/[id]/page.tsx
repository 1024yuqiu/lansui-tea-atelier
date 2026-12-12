import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getArticle, getNews } from '@/lib/db';
import { Markdown } from '@/components/ui';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) { const a = getArticle(Number((await params).id)); return { title: a?.title || '记事未找到', description: a?.summary, openGraph: { title: a?.title, description: a?.summary, type: 'article', images: a ? [a.image.endsWith(".svg") ? "/images/og.png" : a.image] : [] } }; }
export default async function Article({ params }: { params: Promise<{ id: string }> }) {
  const article = getArticle(Number((await params).id)); if (!article) notFound();
  const related = getNews().find(n => n.id !== article.id);
  return <article className="article-detail container"><Link href="/news" className="back-link"><ArrowLeft size={16}/> 返回岚穗记事</Link><header><div className="article-meta"><span>{article.category}</span><time>{article.published_at.replaceAll('-','.')}</time></div><h1>{article.title}</h1><p>{article.summary}</p></header><img className="article-cover" src={article.image} alt={article.title} width="1200" height="700"/><div className="article-body"><Markdown text={article.content}/><div className="article-end"><span>岚穗茶序 / 风味与冲泡记录</span><small>本站为作品集演示，品牌、产品与数据均为虚构，与任何真实企业无关。</small></div>{related && <Link className="next-article" href={`/news/${related.id}`}><span><small>继续阅读</small><b>{related.title}</b></span><ArrowRight size={24}/></Link>}</div></article>;
}
