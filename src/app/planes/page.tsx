
import Link from 'next/link';
import { Check, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PLANES, type PlanId } from '@/config/plans';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export default function PlanesPage() {
  const planIds = Object.keys(PLANES) as PlanId[];

  const renderFeature = (label: string, enabled: boolean, note?: string) => (
    <li className="flex items-start">
      <Check className={cn('mr-3 h-5 w-5 flex-shrink-0', enabled ? 'text-primary' : 'text-muted/50')} />
      <span className={cn(!enabled && 'text-muted/70 line-through')}>
        {label}
      </span>
      {note && (
         <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="ml-2 h-4 w-4 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent>
                <p>{note}</p>
              </TooltipContent>
            </Tooltip>
         </TooltipProvider>
      )}
    </li>
  );

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl font-bold text-foreground sm:text-5xl">
          Elige el Plan Perfecto para tu Negocio
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Selecciona tu plan, completa tu perfil y empieza a recibir clientes hoy.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {planIds.map((planId) => {
          const plan = PLANES[planId];
          const isPopular = planId === 'oro';

          return (
            <Card
              key={planId}
              className={cn('flex flex-col', isPopular ? 'border-primary ring-2 ring-primary' : '')}
            >
              <CardHeader className="text-center">
                {isPopular && (
                  <div className="mb-2">
                    <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                      Más Popular
                    </span>
                  </div>
                )}
                <CardTitle className="font-headline text-2xl">{plan.nombre}</CardTitle>
                <CardDescription>{plan.copy}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-6">
                {plan.precioMensual > 0 && (
                  <div className="text-center">
                    <span className="text-4xl font-bold">${plan.precioMensual.toFixed(2)}</span>
                    <span className="text-muted-foreground">/mes</span>
                  </div>
                )}
                 {plan.precioMensual === 0 && (
                  <div className="text-center">
                    <span className="text-4xl font-bold">{plan.id === 'gratis' ? 'Gratis' : 'Intercambio'}</span>
                  </div>
                )}
                <ul className="space-y-4 text-muted-foreground">
                  {renderFeature(`${plan.limites.maxGallery} fotos en galería`, true)}
                  {renderFeature(`${plan.limites.maxTags} etiquetas`, true)}
                  {renderFeature(`${plan.limites.maxServicios} productos/servicios`, true)}
                  {renderFeature('Distintivo de "Destacado"', plan.features.destacado)}
                  {renderFeature('Calendario de reservas', plan.features.calendario)}
                  {renderFeature(`Estadísticas ${plan.features.estadisticas}`, true)}
                  {renderFeature(`Soporte ${plan.features.soporte}`, true)}
                  {plan.notas && plan.notas.map(nota => renderFeature(nota, true))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full" variant={isPopular ? 'default' : 'outline'}>
                  <Link href={`/dashboard/registrar-negocio?plan=${planId}`}>
                    Seleccionar Plan {plan.nombre}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
