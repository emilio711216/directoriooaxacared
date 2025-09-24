
import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/contexts/auth-context';
import MainLayout from '@/components/main-layout';
import { verifyDatasets } from '@/lib/guards/verify-datasets';

// Run data verification at build time
try {
  verifyDatasets();
} catch (error) {
  console.error(error);
  // Optional: Decide if the build should fail if data is inconsistent
  // process.exit(1);
}

export const metadata: Metadata = {
  title: 'OAXACA RED | El Directorio',
  description:
    'El directorio de negocios de Oaxaca con las mejores opciones y actualizaciones.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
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
          <MainLayout>{children}</MainLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
