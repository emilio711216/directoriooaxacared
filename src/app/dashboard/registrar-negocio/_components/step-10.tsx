
'use client';

import { CheckCircle } from 'lucide-react';

export default function Step10({ goToStep }: { goToStep?: (step: number) => void }) {
  return (
    <div className="flex flex-col items-center justify-center text-center space-y-4 py-12">
      <CheckCircle className="h-16 w-16 text-green-500" />
      <h2 className="text-2xl font-bold">¡Registro completado!</h2>
      <p className="text-muted-foreground max-w-md">
        Hemos recibido la información de tu negocio. Por ahora, es una simulación, pero en un caso real, tu negocio estaría siendo revisado para su publicación.
      </p>
    </div>
  );
}
