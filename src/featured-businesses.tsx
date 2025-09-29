
'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Business } from '@/lib/data';
import { PLANES, PlanId } from '@/config/plans';
import { CATEGORIAS_OAX } from '@/lib/data/categorias-oax';
import { Skeleton } from '@/components/ui/skeleton';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import BusinessCard from '@/components/business-card';

async function getFeaturedBusinesses(): Promise<Business[]> {
    try {
        const featuredPlans: PlanId[] = ['plata', 'oro', 'codapo'];
        const q = query(
            collection(db, "businesses"), 
            where("planId", "in", featuredPlans),
            where("status", "==", "active") // Ensure only active businesses are featured
        );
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

export default function FeaturedBusinesses() {
    const [businesses, setBusinesses] = useState<Business[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const data = await getFeaturedBusinesses();
            setBusinesses(data);
            setLoading(false);
        };
        fetchData();
    }, []);

    if (loading) {
        return (
             <div className="flex justify-center w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-6xl">
                    <Skeleton className="h-[400px] w-full" />
                    <Skeleton className="h-[400px] w-full hidden sm:block" />
                    <Skeleton className="h-[400px] w-full hidden lg:block" />
                </div>
            </div>
        )
    }

    if (businesses.length === 0) {
        return <p className="text-center text-muted-foreground">No hay negocios destacados en este momento.</p>
    }

    return (
        <Carousel
            opts={{
            align: 'start',
            loop: businesses.length > 2, // Only loop if there are enough items
            }}
            className="w-full"
        >
            <CarouselContent>
            {businesses.map((business) => (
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
    )
}
