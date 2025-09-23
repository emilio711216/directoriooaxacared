
import React from 'react';

export const runtime = 'nodejs';

export default function ManageBusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
