import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Brand } from './brand';
export default function Footer() {
  return <footer className="site-footer"><div className="container footer-top"><div><Brand/><p>原叶茶 / 茶饮基底 / 企业茶礼<br/>产品、风味与规格均为演示设定。</p></div><div className="footer-links"><div><span>认识岚穗</span><Link href="/about">品牌故事</Link><Link href="/news">岚穗记事</Link><Link href="/about#spaces">茶事空间</Link></div><div><span>一同做好茶</span><Link href="/products">茶与产品</Link><Link href="/contact">合作咨询</Link><Link href="/downloads">资料下载</Link></div></div><div className="footer-invite"><span>先说明场景、数量与规格。</span><Link href="/contact">提交演示需求 <ArrowUpRight size={20}/></Link><small>工作日 09:00–18:00 · 演示服务时间</small></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} 岚穗茶序</span><span>本站为作品集演示，品牌、产品与数据均为虚构，与任何真实企业无关。</span><div className="footer-legal"><Link href="/privacy">隐私政策</Link><Link href="/terms">用户协议</Link></div></div></footer>;
}
