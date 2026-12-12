import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Product, News } from '@/lib/types';
export function TextLink({ href, children, light = false }: { href: string; children: React.ReactNode; light?: boolean }) { return <Link href={href} className={`text-link ${light ? 'light' : ''}`}>{children}<ArrowUpRight size={18}/></Link>; }
export function ProductCard({ product }: { product: Product }) { return <Link href={`/products/${product.id}`} className="product-card"><div className="product-picture" style={{ background: product.color }}><img src={product.image} alt={`${product.name}演示包装`} width="700" height="760"/><span className="picture-tag">{product.category}</span><span className="picture-arrow"><ArrowUpRight size={20}/></span></div><div className="product-card-meta"><h3>{product.name}</h3><span>{product.spec}</span></div><p>{product.flavor}</p></Link>; }
export function PageIntro({ crumb, title, children }: { crumb: string; title: React.ReactNode; children?: React.ReactNode }) { return <div className="container page-intro"><div className="breadcrumb"><Link href="/">首页</Link><span>/</span><span>{crumb}</span></div><h1>{title}</h1>{children && <p>{children}</p>}</div>; }
export function NewsRow({ article }: { article: News }) { return <Link className="news-row" href={`/news/${article.id}`}><span className="news-category">{article.category}</span><h3>{article.title}</h3><time>{article.published_at.replaceAll('-','.')}</time><ArrowUpRight size={20}/></Link>; }
export function ContactBand() { return <section className="contact-band container"><div><span className="quiet-label">选样 / 包装 / 交付需求</span><h2>采购与选样咨询</h2></div><Link href="/contact" className="button">聊聊合作需求 <ArrowRight size={17}/></Link></section>; }
export function Markdown({ text }: { text: string }) {
  const inline = (line: string) => line.split(/(\*\*[^*]+\*\*)/g).map((part,i) => part.startsWith('**') ? <strong key={i}>{part.slice(2,-2)}</strong> : part);
  return <div className="markdown">{text.split(/\n\s*\n/).map((block,i) => {
    if (block.startsWith('### ')) return <h3 key={i}>{inline(block.slice(4))}</h3>;
    if (block.startsWith('## ')) return <h2 key={i}>{inline(block.slice(3))}</h2>;
    if (block.startsWith('# ')) return <h2 key={i}>{inline(block.slice(2))}</h2>;
    if (block.startsWith('> ')) return <blockquote key={i}>{inline(block.replace(/^> /gm,''))}</blockquote>;
    if (block.startsWith('- ')) return <ul key={i}>{block.split('\n').map((line,j) => <li key={j}>{inline(line.replace(/^- /,''))}</li>)}</ul>;
    return <p key={i}>{inline(block)}</p>;
  })}</div>;
}
