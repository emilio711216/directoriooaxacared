
import Image from 'next/image';
import Link from 'next/link';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import { CATEGORIAS_OAX } from '@/lib/data/categorias-oax';
import CategoryCard from '@/components/category-card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import FeaturedBusinesses from './featured-businesses';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-oaxaca');

  return (
    <div className="flex flex-col">
      <section className="relative h-[60vh] w-full text-white">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover"
            data-ai-hint={heroImage.imageHint}
            priority
          />
        )}
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center">
          <h1 className="font-headline text-5xl font-bold tracking-tight md:text-7xl">
            OAXACA RED
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">
            El Directorio, con las mejores opciones y actualizaciones que buscas.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center font-headline text-4xl font-bold text-foreground">
            Categorías Principales
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {CATEGORIAS_OAX.slice(0, 12).map((category) => (
              <CategoryCard key={category.slug} category={category} />
            ))}
          </div>
        </div>
      </section>

      
      <section className="bg-secondary/50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center font-headline text-4xl font-bold text-foreground">
            Negocios Destacados
          </h2>
          <Suspense fallback={
             <div className="flex justify-center w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-6xl">
                    <Skeleton className="h-[400px] w-full" />
                    <Skeleton className="h-[400px] w-full hidden sm:block" />
                    <Skeleton className="h-[400px] w-full hidden lg:block" />
                </div>
            </div>
          }>
            <FeaturedBusinesses />
          </Suspense>
        </div>
      </section>
      
    </div>
  );
}

    