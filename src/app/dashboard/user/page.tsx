import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function UserPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Panel de Usuario</CardTitle>
          <CardDescription>
            Gestiona tu perfil, tus negocios favoritos y tu configuración.
          </CardDescription>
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
