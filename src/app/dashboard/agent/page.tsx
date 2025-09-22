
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

export default function AgentPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Panel de Agente</CardTitle>
              <CardDescription>
                Herramientas para la gestión de tus actividades como agente.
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
            Este es tu centro de operaciones para administrar los negocios que
            representas y seguir tu rendimiento.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
