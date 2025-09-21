'use client';
import Link from 'next/link';
import * as LucideIcons from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { type Category } from '@/lib/data';

type CategoryCardProps = {
  category: Category;
};

type IconName = keyof typeof LucideIcons;

export default function CategoryCard({ category }: CategoryCardProps) {
  const Icon = LucideIcons[category.icon as IconName] || LucideIcons.HelpCircle;

  return (
    <Link href="#" className="group">
      <Card className="transform transition-transform duration-300 ease-in-out group-hover:-translate-y-1 group-hover:shadow-lg">
        <CardContent className="flex flex-col items-center justify-center p-4 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
            <Icon className="h-8 w-8" />
          </div>
          <p className="font-semibold text-foreground">{category.name}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
