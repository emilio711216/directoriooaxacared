import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function BusinessPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Panel de Negocio</CardTitle>
          <CardDescription>
            Administra la información y el perfil de tu negocio.
          </CardDescription>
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
