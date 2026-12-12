import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { getProducts } from '@/lib/db';
import { categories } from '@/lib/site';
import { PageIntro, ProductCard, ContactBand } from '@/components/ui';
export const metadata: Metadata = { title: '茶与产品', description: '发现岚穗茶序的原叶茶、茶饮基底与企业礼赠系列，了解风味、规格与冲泡建议。' };
export const dynamic = 'force-dynamic';
export default async function Products({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category = '全部产品', q = '' } = await searchParams;
  const products = getProducts().filter(p => (category === '全部产品' || p.category === category) && `${p.name}${p.flavor}${p.category}`.includes(q));
  return <><PageIntro crumb="茶与产品" title="茶与产品">按原叶茶、茶饮基底与企业礼赠筛选，查看规格、产区设定与冲泡参数。</PageIntro><section className="container product-list-section"><div className="filter-bar"><nav aria-label="产品类别" className="tabs">{categories.map(c => <Link key={c} href={`/products?category=${encodeURIComponent(c)}${q ? `&q=${encodeURIComponent(q)}` : ''}`} className={category === c ? 'selected' : ''}>{c}</Link>)}</nav><form className="search-form" action="/products"><input type="hidden" name="category" value={category}/><input name="q" placeholder="寻找一款茶" aria-label="搜索产品" defaultValue={q}/><button aria-label="开始搜索"><Search size={18}/></button></form></div><p className="result-count">{q ? `“${q}”的搜索结果` : category} <span>{products.length} 款</span></p><div className="product-grid catalog-grid">{products.map(p => <ProductCard key={p.id} product={p}/>)}</div>{!products.length && <div className="empty-state"><h2>暂时没有找到这款茶</h2><p>试试其他关键词，或直接告诉我们你的需求。</p><Link href="/products" className="text-link">查看全部产品</Link></div>}</section><ContactBand/></>;
}
