import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function AgentPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Panel de Agente</CardTitle>
          <CardDescription>
            Herramientas para la gestión de tus actividades como agente.
          </CardDescription>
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
