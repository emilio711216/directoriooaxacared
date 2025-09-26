
'use client';

import { CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Step10({ goToStep }: { goToStep?: (step: number) => void }) {
  return (
    <div className="flex flex-col items-center justify-center text-center space-y-4 py-12">
      <CheckCircle className="h-16 w-16 text-green-500" />
      <h2 className="text-2xl font-bold">¡Registro completado!</h2>
      <p className="text-muted-foreground max-w-md">
        Hemos recibido la información de tu negocio. Tu negocio estará ahora pendiente de revisión por un administrador antes de ser publicado en el directorio.
      </p>
       <div className="flex gap-4 mt-6">
        <Button asChild variant="outline">
          <Link href="/dashboard">Ir al Dashboard</Link>
        </Button>
        <Button asChild>
          <Link href="/dashboard/mis-negocios">Ver mis negocios</Link>
        </Button>
      </div>
    </div>
  );
}
