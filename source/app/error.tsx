'use client';
export default function ErrorPage({ reset }: { reset: () => void }) { return <main className="empty-state"><h1>这一页暂时没能打开</h1><p>请稍后重试，或返回首页继续浏览。</p><button className="button" onClick={reset}>重新加载</button><a className="text-link" href="/">返回首页</a><small className="standalone-disclaimer">本站为作品集演示，品牌、产品与数据均为虚构，与任何真实企业无关。</small></main>; }
