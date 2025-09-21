'use client';
import Link from 'next/link';
import * as LucideIcons from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

// This is a temporary mapping. We might want to move this to the data file.
const iconMap: { [key: string]: keyof typeof LucideIcons } = {
    'artesanias': 'Palette',
    'gastronomia': 'UtensilsCrossed',
    'mezcalerias': 'GlassWater',
    'tours': 'Map',
    'hospedaje': 'BedDouble',
    'textiles': 'WrapText',
    'cafeterias': 'Coffee',
    'arte-galerias': 'Paintbrush',
    'mercados': 'ShoppingBasket',
    'salud-bienestar': 'HeartPulse',
    'eventos-bodas': 'CalendarDays',
    'transporte': 'Car',
    'talleres': 'BookOpen',
    'servicios': 'Wrench',
    'tiendas': 'Store',
};

type CategoryCardProps = {
  category: {
    nombre: string;
    slug: string;
  };
};

export default function CategoryCard({ category }: CategoryCardProps) {
  const Icon = LucideIcons[iconMap[category.slug] || 'HelpCircle'];

  return (
    <Link href="#" className="group">
      <Card className="transform transition-transform duration-300 ease-in-out group-hover:-translate-y-1 group-hover:shadow-lg">
        <CardContent className="flex flex-col items-center justify-center p-4 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
            <Icon className="h-8 w-8" />
          </div>
          <p className="font-semibold text-foreground">{category.nombre}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
