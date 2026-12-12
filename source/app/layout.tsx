import type { Metadata } from 'next';
import '@fontsource/noto-serif-sc/400.css';
import '@fontsource/noto-serif-sc/600.css';
import './globals.css';
import './motion.css';
import { siteUrl } from '@/lib/site';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: '岚穗茶序｜源于山野，融入日常', template: '%s｜岚穗茶序' },
  description: '岚穗茶序，专注原叶茶、茶饮基底与企业茶礼。按风味、规格与冲泡参数展示产品。企业官网与内容管理作品集演示。',
  openGraph: { title: '岚穗茶序｜源于山野，融入日常', description: '展示茶款规格、风味与冲泡建议。原叶茶、茶饮基底与企业合作的虚构品牌演示。', locale: 'zh_CN', type: 'website', images: [{ url: '/images/og.png', width: 1200, height: 630, alt: '山间茶田氛围示意' }] },
  robots: { index: true, follow: true },
};
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="zh-CN"><body>{children}</body></html>; }
