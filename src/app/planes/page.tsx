import Link from 'next/link';
import { Check } from 'lucide-react';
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

export default function PlanesPage() {
  const planIds = Object.keys(PLANES) as PlanId[];

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl font-bold text-foreground sm:text-5xl">
          Elige el Plan Perfecto para tu Negocio
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Desde un perfil gratuito hasta herramientas avanzadas, tenemos una opción para cada etapa de tu crecimiento.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {planIds.map((planId) => {
          const plan = PLANES[planId];
          const isPremium = planId === 'premium';

          return (
            <Card
              key={planId}
              className={cn('flex flex-col', isPremium ? 'border-primary ring-2 ring-primary' : '')}
            >
              <CardHeader className="text-center">
                {isPremium && (
                  <div className="mb-2">
                    <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                      Más Popular
                    </span>
                  </div>
                )}
                <CardTitle className="font-headline text-2xl">{plan.label}</CardTitle>
                <CardDescription>{plan.priceDescription}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-6">
                <div className="text-center">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">/mes</span>
                </div>
                <ul className="space-y-4 text-muted-foreground">
                  <li className="flex items-start">
                    <Check className="mr-3 h-5 w-5 flex-shrink-0 text-primary" />
                    <span>{plan.maxGallery} fotos en galería</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="mr-3 h-5 w-5 flex-shrink-0 text-primary" />
                    <span>{plan.maxTags} etiquetas/palabras clave</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="mr-3 h-5 w-5 flex-shrink-0 text-primary" />
                    <span>{plan.maxServices} servicios/comodidades</span>
                  </li>
                  <li className="flex items-start">
                    <Check className={cn('mr-3 h-5 w-5 flex-shrink-0', plan.extras.featuredBadge ? 'text-primary' : 'text-muted/50')} />
                    <span className={cn(!plan.extras.featuredBadge && 'text-muted/70 line-through')}>
                      Distintivo de "Destacado"
                    </span>
                  </li>
                   <li className="flex items-start">
                    <Check className={cn('mr-3 h-5 w-5 flex-shrink-0', plan.extras.calendar ? 'text-primary' : 'text-muted/50')} />
                    <span className={cn(!plan.extras.calendar && 'text-muted/70 line-through')}>
                      Calendario de reservas y citas
                    </span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full" variant={isPremium ? 'default' : 'outline'}>
                  <Link href={`/dashboard/registrar-negocio?plan=${planId}`}>
                    Seleccionar Plan {plan.label}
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
