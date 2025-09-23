import React from 'react';

// Forzar el runtime de Node.js para este segmento de la ruta,
// lo que es necesario para que el Firebase Admin SDK funcione correctamente.
export const runtime = 'nodejs';

export default function BusinessIdLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
