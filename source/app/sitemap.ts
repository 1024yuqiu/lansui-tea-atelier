import type { MetadataRoute } from 'next';
import { getProducts, getNews } from '@/lib/db';
import { siteUrl } from '@/lib/site';
export const dynamic = 'force-dynamic';
export default function sitemap(): MetadataRoute.Sitemap { return [ ...['','/about','/products','/news','/downloads','/contact','/privacy','/terms'].map(p => ({ url: `${siteUrl}${p}`, changeFrequency: 'weekly' as const, priority: p ? 0.7 : 1 })), ...getProducts().map(p => ({ url: `${siteUrl}/products/${p.id}`, priority: 0.6 })), ...getNews().map(n => ({ url: `${siteUrl}/news/${n.id}`, lastModified: new Date(n.published_at), priority: 0.5 })) ]; }
