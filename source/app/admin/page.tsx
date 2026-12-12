import type { Metadata } from 'next';
import { isAdmin,passwordChangeRequired } from '@/lib/auth';
import Login from '@/components/admin-login';
import Admin from '@/components/admin';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '内容管理', robots: { index: false, follow: false } };
export default async function AdminPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  if (!(await isAdmin())) return <Login/>;
  const { section } = await searchParams;
  return <Admin requirePasswordChange={passwordChangeRequired()} section={['products','news','messages','resources'].includes(section || '') ? section! : 'overview'}/>;
}
