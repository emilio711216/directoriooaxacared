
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

export default function UserPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Panel de Usuario</CardTitle>
              <CardDescription>
                Gestiona tu perfil, tus negocios favoritos y tu configuración.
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
            Aquí puedes ver los negocios que has guardado, editar tu información
            de perfil y ajustar tus preferencias en la aplicación.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
