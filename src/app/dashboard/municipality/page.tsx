import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function MunicipalityPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Panel de Municipio</CardTitle>
          <CardDescription>
            Información y gestión para representantes municipales.
          </CardDescription>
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
