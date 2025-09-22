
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

export default function MunicipalityPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Panel de Municipio</CardTitle>
              <CardDescription>
                Información y gestión para representantes municipales.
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
            Este espacio te permite administrar la información oficial y los
            eventos relacionados con tu municipio.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
