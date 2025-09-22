
'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { PLANES, type PlanId } from '@/config/plans';
import PlanesTable from './_components/planes-table';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';

const planIds = Object.keys(PLANES) as PlanId[];

export default function PlanesPage() {
  const searchParams = useSearchParams();
  const businessId = searchParams.get('businessId');

  const faqItems = [
    {
      question: '¿Puedo cambiar de plan en cualquier momento?',
      answer:
        'Sí, puedes mejorar tu plan (por ejemplo, de Bronce a Plata) en cualquier momento desde tu panel de negocio. Los cambios se aplicarán al inicio de tu próximo ciclo de facturación.',
    },
    {
      question: '¿Cómo funciona la renovación?',
      answer:
        'Los planes de pago (Bronce, Plata, Oro) se renuevan automáticamente según el ciclo que elijas (mensual, semestral o anual). El plan Gratuito requiere una renovación manual cada 30 días, pero te notificaremos para que no pierdas tu visibilidad.',
    },
    {
      question: '¿Qué beneficios adicionales tengo con el Plan Oro?',
      answer:
        'El Plan Oro te da la máxima visibilidad en los listados, la mayor cantidad de imágenes en tu perfil, y acceso a todas las herramientas de promoción como cupones y calendarios. Además, recibirás soporte prioritario y acceso anticipado a nuevas funcionalidades.',
    },
    {
        question: '¿Qué tipo de productos o servicios puedo ofrecer en el Plan Trueque?',
        answer:
            'Buscamos intercambios que aporten valor a la comunidad o al equipo de Oaxaca Red. Puede ser desde productos (café, artesanías, alimentos) hasta servicios (clases, masajes, consultorías). Cada propuesta se revisa individualmente para asegurar un acuerdo justo.'
    },
    {
        question: '¿En qué consiste el plan CODAPO?',
        answer:
            'Es una alianza estratégica con la fundación CODAPO. Si eres un negocio afiliado y ofreces un descuento a otros miembros de la fundación, obtienes todos los beneficios del Plan Oro con un 20% de descuento en tu suscripción publicitaria con Oaxaca Red.'
    }
  ];

  const getPlanLink = (planId: PlanId) => {
    if (businessId) {
      return `/dashboard/mis-negocios/${businessId}/editar?plan=${planId}`;
    }
    return `/dashboard/registrar-negocio?plan=${planId}`;
  };

  return (
    <div className="flex flex-col">
      <section className="bg-primary/90 text-primary-foreground">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="font-headline text-4xl font-bold sm:text-5xl">
            Planes Oaxaca Red
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-primary-foreground/90">
            Elige el plan que mejor se adapte a tu negocio y crece con nosotros.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-12 text-center font-headline text-3xl font-bold text-foreground sm:text-4xl">
            Comparativa de Planes
        </h2>
        <PlanesTable selectedPeriod="mensual" businessId={businessId} />
      </section>

       <section className="bg-secondary/30 py-16">
        <div className="container mx-auto px-4">
             <h2 className="mb-12 text-center font-headline text-3xl font-bold text-foreground sm:text-4xl">
                Conoce Nuestros Planes
            </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {planIds.map((planId) => {
              const plan = PLANES[planId];
              const isPopular = plan.id === 'plata';
              
              return (
                <Card
                  key={plan.id}
                  className={cn(
                    'flex flex-col', 
                    isPopular ? 'border-primary ring-2 ring-primary' : '',
                    plan.id === 'oro' && 'border-amber-500',
                    plan.id === 'codapo' && 'border-blue-500'
                    )}
                >
                  <CardHeader>
                    <CardTitle className="font-headline text-2xl">{plan.nombre}</CardTitle>
                    <CardDescription className="min-h-[40px]">{plan.copy}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                     <p className="text-sm text-muted-foreground">{plan.descripcion}</p>
                     <div className="mt-4 text-center">
                        {plan.precioMensual > 0 ? (
                             <p className="text-3xl font-bold">${plan.precioMensual.toFixed(2)}<span className="text-sm font-normal text-muted-foreground">/mes</span></p>
                        ) : (
                            <p className="text-3xl font-bold">{plan.id === 'gratis' ? 'Gratis' : 'Intercambio'}</p>
                        )}
                     </div>
                  </CardContent>
                  <CardFooter>
                    <Button asChild className="w-full" variant={isPopular ? 'default' : 'outline'}
                     style={{
                        '--bg-color': plan.id === 'bronce' ? 'hsl(25, 35%, 50%)' : plan.id === 'oro' ? 'hsl(38, 92%, 50%)' : plan.id === 'trueque' ? 'hsl(140, 50%, 50%)' : plan.id === 'codapo' ? 'hsl(220, 80%, 55%)' : undefined,
                        '--text-color': 'hsl(var(--primary-foreground))'
                     } as React.CSSProperties}
                     className={cn({
                        'bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--bg-color)]/90 border-transparent': ['bronce', 'oro', 'trueque', 'codapo'].includes(plan.id) && !isPopular
                     })}
                    >
                       <Link href={getPlanLink(plan.id)}>
                        {plan.btnText}
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
       </section>
      
      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-8 text-center font-headline text-3xl font-bold text-foreground sm:text-4xl">
          Preguntas Frecuentes
        </h2>
        <Accordion type="single" collapsible className="w-full max-w-3xl mx-auto">
          {faqItems.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
