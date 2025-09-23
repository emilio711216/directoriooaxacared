
'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { Toaster } from '@/components/ui/toaster';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith('/dashboard');

  return (
    <>
      <div className="flex min-h-screen flex-col">
        {!isDashboard && <Header />}
        <main className="flex-grow">{children}</main>
        {!isDashboard && <Footer />}
      </div>
      <Toaster />
    </>
  );
}
