import Header from '@/components/header';
import Footer from '@/components/footer';
import ScrollReveal from '@/components/scroll-reveal';
export default function SiteLayout({ children }: { children: React.ReactNode }) { return <><a href="#main" className="skip-link">跳到正文</a><Header/><main id="main">{children}<ScrollReveal/></main><Footer/></>; }
