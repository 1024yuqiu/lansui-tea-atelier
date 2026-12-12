import Link from 'next/link';
import { Brand, MountainMark } from '@/components/brand';
export default function NotFound() { return <main className="not-found"><Brand/><MountainMark/><span>404 / 山路走岔了</span><h1>这一页，暂未寻到。</h1><p>或许茶叶换了位置，或许故事还在路上。</p><Link href="/" className="button">回到岚穗首页</Link><small className="standalone-disclaimer">本站为作品集演示，品牌、产品与数据均为虚构，与任何真实企业无关。</small></main>; }
