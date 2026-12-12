import Link from 'next/link';
export function MountainMark({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M5 32 19 13l11 15 6-8 9 12M7 38h36M19 13v26M14 29c7-2 14-1 22 3M26 15c5 0 8-3 9-8-5 0-9 3-9 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
export function Brand({ light = false }: { light?: boolean }) {
  return <Link href="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="岚穗茶序首页"><MountainMark /><span><b>岚穗茶序</b><small>Lansui Tea Atelier</small></span></Link>;
}
