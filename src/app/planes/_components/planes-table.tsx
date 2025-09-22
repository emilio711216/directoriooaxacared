
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import { PLANES, type PlanId, type PlanFeatureDef } from '@/config/plans';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import type { Periodicidad } from '@/config/plans';

const planOrder: PlanId[] = ['gratis', 'bronce', 'plata', 'oro', 'trueque', 'codapo'];

const featureRows: {
  label: string;
  key: keyof PlanFeatureDef;
  isBoolean?: boolean;
}[] = [
  { label: 'Categorías permitidas', key: 'categoriasPermitidas' },
  { label: 'Subcategorías (máx.)', key: 'maxSubcategorias' },
  { label: 'Eventos (por mes)', key: 'maxEventos' },
  { label: 'Cupones (por mes)', key: 'maxCupones' },
  { label: 'Vacantes (por mes)', key: 'maxVacantes' },
  { label: 'Acceso a redes sociales', key: 'accesoRedesSociales', isBoolean: true },
  { label: 'Aparece en buscador', key: 'apareceEnBuscador', isBoolean: true },
  {
    label: 'Publicación como "Destacado"',
    key: 'publicacionDestacada',
    isBoolean: true,
  },
  {
    label: 'Calendario (Eventos/Citas)',
    key: 'calendario',
    isBoolean: true,
  },
  {
    label: 'Botón de contacto directo',
    key: 'botonContactoDirecto',
    isBoolean: true,
  },
  { label: 'Imágenes en ficha (máx.)', key: 'maxImagenes' },
];

const Checkmark = () => <Check className="mx-auto h-5 w-5 text-green-600" />;
const Crossmark = () => <X className="mx-auto h-5 w-5 text-destructive" />;

function renderFeatureValue(value: any, isBoolean?: boolean) {
  if (isBoolean) {
    return value ? <Checkmark /> : <Crossmark />;
  }
  if (typeof value === 'number' && value === 0) {
    return <Crossmark />;
  }
  return <span className="text-sm text-center block">{value}</span>;
}

interface PlanesTableProps {
  selectedPeriod: Periodicidad;
  businessId?: string | null;
}

export default function PlanesTable({ selectedPeriod, businessId }: PlanesTableProps) {
  const isMobile = useIsMobile();

  const getPlanLink = (planId: PlanId) => {
    if (businessId) {
      return `/dashboard/mis-negocios/${businessId}/editar?plan=${planId}`;
    }
    return `/dashboard/registrar-negocio?plan=${planId}`;
  };

  if (isMobile) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {planOrder.map((planId) => {
          const plan = PLANES[planId];
          const isPopular = plan.id === 'plata';
          return (
            <Card key={planId} className={cn(isPopular && 'border-primary ring-2 ring-primary')}>
              <CardContent className="p-4">
                <h3 className="font-headline text-xl font-bold mb-4">{plan.nombre}</h3>
                <ul className="space-y-3">
                  {featureRows.map((row) => (
                    <li key={row.key} className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">{row.label}</span>
                      <div className="font-medium text-right">
                        {renderFeatureValue(plan.features[row.key], row.isBoolean)}
                      </div>
                    </li>
                  ))}
                </ul>
                 <Button asChild className="w-full mt-6" variant={isPopular ? 'default' : 'outline'}>
                    <Link href={getPlanLink(planId)}>
                        {plan.btnText}
                    </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  }

  return (
    <Card>
        <Table>
        <TableHeader>
            <TableRow>
            <TableHead className="w-[250px] font-bold text-base">Característica</TableHead>
            {planOrder.map((planId) => {
                const isPopular = PLANES[planId].id === 'plata';
                return (
                    <TableHead key={planId} className={cn("text-center", isPopular && "text-primary")}>
                       <p className="font-headline text-lg font-bold">{PLANES[planId].nombre}</p>
                       <p className="text-xs text-muted-foreground">{PLANES[planId].copy}</p>
                    </TableHead>
                )
            })}
            </TableRow>
        </TableHeader>
        <TableBody>
            {featureRows.map((row, rowIndex) => (
            <TableRow key={row.key} className={cn(rowIndex % 2 !== 0 && 'bg-muted/50')}>
                <TableCell className="font-medium text-muted-foreground">{row.label}</TableCell>
                {planOrder.map((planId) => (
                <TableCell key={`${planId}-${row.key}`} className="text-center font-semibold">
                    {renderFeatureValue(PLANES[planId].features[row.key], row.isBoolean)}
                </TableCell>
                ))}
            </TableRow>
            ))}
            <TableRow>
                 <TableCell></TableCell>
                 {planOrder.map((planId) => {
                    const plan = PLANES[planId];
                    const isPopular = plan.id === 'plata';
                    return (
                        <TableCell key={`btn-${planId}`} className="text-center p-4">
                            <Button asChild className="w-full" variant={isPopular ? 'default' : 'outline'}
                             style={{
                                '--bg-color': plan.id === 'bronce' ? 'hsl(25, 35%, 50%)' : plan.id === 'oro' ? 'hsl(38, 92%, 50%)' : plan.id === 'trueque' ? 'hsl(140, 50%, 50%)' : plan.id === 'codapo' ? 'hsl(220, 80%, 55%)' : undefined,
                                '--text-color': 'hsl(var(--primary-foreground))'
                             } as React.CSSProperties}
                             className={cn({
                                'bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--bg-color)]/90 border-transparent': ['bronce', 'oro', 'trueque', 'codapo'].includes(plan.id) && !isPopular
                             })}
                            >
                                <Link href={getPlanLink(planId)}>
                                    {plan.btnText}
                                </Link>
                            </Button>
                        </TableCell>
                    )
                 })}
            </TableRow>
        </TableBody>
        </Table>
    </Card>
  );
}
