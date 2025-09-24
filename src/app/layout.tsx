
import type { Metadata } from 'next';
import { Alegreya } from 'next/font/google';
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

const alegreya = Alegreya({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-alegreya',
});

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
    <html lang="es" className={`${alegreya.variable}`}>
      <body className="font-body antialiased">
        <AuthProvider>
          <MainLayout>{children}</MainLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
