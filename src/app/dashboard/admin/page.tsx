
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

export default function AdminPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Panel de Administrador</CardTitle>
              <CardDescription>
                Gestión general de la aplicación OAXACA RED.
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
            Desde aquí podrás gestionar usuarios, categorías, listados y la
            configuración general del sitio.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
