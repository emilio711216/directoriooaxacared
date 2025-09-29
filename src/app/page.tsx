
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
import { adminDb } from '@/lib/firebase/admin';

// Revalidar cada hora para obtener nuevas configuraciones
export const revalidate = 3600;

async function getSiteSettings() {
  try {
    const docRef = adminDb.doc('siteConfiguration/main');
    const docSnap = await docRef.get();
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching site settings for homepage:", error);
    return null;
  }
}

export default async function Home() {
  const siteSettings = await getSiteSettings();
  const heroImages = siteSettings?.heroImages || [];
  const defaultHeroImage = PlaceHolderImages.find((img) => img.id === 'hero-oaxaca');

  return (
    <div className="flex flex-col">
      <section className="relative h-[60vh] w-full text-white">
        {heroImages.length > 0 ? (
           <Carousel
            opts={{ loop: true }}
            className="h-full w-full"
           >
            <CarouselContent className="h-full">
              {heroImages.map((image: any, index: React.Key | null | undefined) => (
                <CarouselItem key={index} className="relative h-full w-full">
                  <Image
                    src={image.url}
                    alt={image.alt}
                    fill
                    className="object-cover"
                    priority={index === 0}
                  />
                  {image.link && (
                    <Link href={image.link} target="_blank" className="absolute inset-0 z-10" aria-label={image.alt} />
                  )}
                </CarouselItem>
              ))}
            </CarouselContent>
            {heroImages.length > 1 && (
                <>
                    <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-20" />
                    <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-20" />
                </>
            )}
          </Carousel>
        ) : defaultHeroImage && (
          <Image
            src={defaultHeroImage.imageUrl}
            alt={defaultHeroImage.description}
            fill
            className="object-cover"
            data-ai-hint={defaultHeroImage.imageHint}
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
