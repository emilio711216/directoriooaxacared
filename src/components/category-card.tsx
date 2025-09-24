'use client';
import Link from 'next/link';
import * as LucideIcons from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { Categoria } from '@/lib/data/categorias-oax';

type CategoryCardProps = {
  category: Categoria;
};

// Mapeo para asegurar que solo se usan iconos válidos
const iconMap: { [key: string]: React.FC<React.SVGProps<SVGSVGElement>> } = {
  Palette: LucideIcons.Palette,
  UtensilsCrossed: LucideIcons.UtensilsCrossed,
  GlassWater: LucideIcons.GlassWater,
  Map: LucideIcons.Map,
  BedDouble: LucideIcons.BedDouble,
  WrapText: LucideIcons.WrapText,
  Coffee: LucideIcons.Coffee,
  Paintbrush: LucideIcons.Paintbrush,
  ShoppingBasket: LucideIcons.ShoppingBasket,
  HeartPulse: LucideIcons.HeartPulse,
  CalendarDays: LucideIcons.CalendarDays,
  Car: LucideIcons.Car,
  BookOpen: LucideIcons.BookOpen,
  Wrench: LucideIcons.Wrench,
  Store: LucideIcons.Store,
  HelpCircle: LucideIcons.HelpCircle,
  Briefcase: LucideIcons.Briefcase,
  Bike: LucideIcons.Bike,
  Dog: LucideIcons.Dog,
  Users: LucideIcons.Users,
  Laptop: LucideIcons.Laptop,
  Building: LucideIcons.Building,
  Scissors: LucideIcons.Scissors,
  Megaphone: LucideIcons.Megaphone,
};

export default function CategoryCard({ category }: CategoryCardProps) {
  const IconComponent = category.icon && iconMap[category.icon]
    ? iconMap[category.icon]
    : LucideIcons.HelpCircle;

  return (
    <Link href={`/directorio?category=${category.slug}`} className="group">
      <Card className="transform transition-transform duration-300 ease-in-out group-hover:-translate-y-1 group-hover:shadow-lg">
        <CardContent className="flex flex-col items-center justify-center p-4 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
            <IconComponent className="h-8 w-8" />
          </div>
          <p className="font-semibold text-foreground">{category.nombre}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

    