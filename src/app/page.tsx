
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
import BusinessCard from '@/components/business-card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { collection, query, where, getDocs, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Business } from '@/lib/data';
import { PLANES, PlanId } from '@/config/plans';

async function getFeaturedBusinesses(): Promise<Business[]> {
    try {
        const featuredPlans: PlanId[] = ['plata', 'oro', 'codapo'];
        const q = query(collection(db, "businesses"), where("planId", "in", featuredPlans));
        const querySnapshot = await getDocs(q);
        
        const businessesData = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
           const data = doc.data();
           const planId = (data.planId as PlanId) || 'gratis';
           const plan = PLANES[planId] || PLANES['gratis'];
           
           return {
             id: doc.id,
             name: data.businessName || 'Nombre no disponible',
             description: data.description || 'Descripción no disponible.',
             category: CATEGORIAS_OAX.find(c => c.slug === data.categoryId)?.nombre || data.categoryId || 'Sin categoría',
             categoryId: data.categoryId || '',
             image: 'business-1', // Placeholder image, can be improved later
             rating: (data.businessName.length % 4) + 1.5, // Mock rating
             reviewsCount: Math.floor(((data.businessName.length % 4) + 1.5) * 13), // Mock reviews
             regionId: data.region || '',
             municipalityId: data.municipality || '',
             planId: planId,
             isFeatured: plan.features.publicacionDestacada || false,
             latitude: data.latitude || 0,
             longitude: data.longitude || 0,
           } as Business;
        });
        
        return businessesData;

      } catch (error) {
        console.error("Error fetching featured businesses: ", error);
        return [];
      }
}


export default async function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-oaxaca');
  const featuredBusinesses = await getFeaturedBusinesses();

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
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5">
            {CATEGORIAS_OAX.map((category) => (
              <CategoryCard key={category.slug} category={category} />
            ))}
          </div>
        </div>
      </section>

      {featuredBusinesses.length > 0 && (
        <section className="bg-secondary/50 py-16">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center font-headline text-4xl font-bold text-foreground">
              Negocios Destacados
            </h2>
            <Carousel
              opts={{
                align: 'start',
                loop: featuredBusinesses.length > 2, // Only loop if there are enough items
              }}
              className="w-full"
            >
              <CarouselContent>
                {featuredBusinesses.map((business) => (
                  <CarouselItem
                    key={business.id}
                    className="md:basis-1/2 lg:basis-1/3"
                  >
                    <div className="p-1">
                      <BusinessCard business={business} />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="ml-12 hidden sm:flex" />
              <CarouselNext className="mr-12 hidden sm:flex" />
            </Carousel>
          </div>
        </section>
      )}
    </div>
  );
}
