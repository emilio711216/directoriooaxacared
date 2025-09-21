
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Image } from 'lucide-react';

export default function Step6({ goToStep }: { goToStep?: (step: number) => void }) {
  return (
    <div className="space-y-6">
      <Card className="border-dashed border-2">
        <CardHeader>
          <CardTitle>Imágenes del Negocio</CardTitle>
          <CardDescription>
            El logo, la foto de portada y la galería hacen que tu perfil destaque.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-8 gap-4">
              <Image className="h-12 w-12" />
             <p className="max-w-md">
                Nota: La funcionalidad para subir imágenes estará disponible en tu panel de negocio una vez que hayas completado el registro inicial.
             </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
