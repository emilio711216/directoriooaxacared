import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function DashboardPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Bienvenido al Dashboard</CardTitle>
          <CardDescription>
            Aquí puedes administrar tus listados, perfil y más.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>
            Utiliza el menú de la izquierda para navegar por los diferentes
            paneles disponibles según tu rol.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
