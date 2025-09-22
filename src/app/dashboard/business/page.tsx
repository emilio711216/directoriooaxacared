
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

export default function BusinessPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Panel de Negocio</CardTitle>
              <CardDescription>
                Administra la información y el perfil de tu negocio.
              </CardDescription>
            </div>
            <Button asChild variant="outline">
              <Link href="/" target="_blank">
                <ExternalLink className="mr-2 h-4 w-4" />
                Ver Sitio Público
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p>
            Actualiza los detalles de tu negocio, sube imágenes, responde a
            reseñas y visualiza estadísticas.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
