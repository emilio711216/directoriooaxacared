
'use client';

import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { AuthProvider } from '@/contexts/auth-context';
import { usePathname } from 'next/navigation';

// Metadata cannot be exported from a client component.
// We can either move it to a server component or define it statically.
// For now, we'll keep it simple and remove the export, as it's not critical for this fix.
// export const metadata: Metadata = {
//   title: 'OAXACA RED | El Directorio',
//   description:
//     'El directorio de negocios de Oaxaca con las mejores opciones y actualizaciones.',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith('/dashboard');

  return (
    <html lang="es">
      <head>
        <title>OAXACA RED | El Directorio</title>
        <meta name="description" content="El directorio de negocios de Oaxaca con las mejores opciones y actualizaciones." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400..900;1,400..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            {!isDashboard && <Header />}
            <main className="flex-grow">{children}</main>
            {!isDashboard && <Footer />}
          </div>
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
