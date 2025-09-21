import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function AdminPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Panel de Administrador</CardTitle>
          <CardDescription>
            Gestión general de la aplicación OAXACA RED.
          </CardDescription>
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
