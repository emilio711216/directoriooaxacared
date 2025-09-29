
'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, QueryDocumentSnapshot, DocumentData, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { regions, municipalities } from '@/lib/data';
import { CATEGORY_OPTIONS, CATEGORIAS_OAX } from '@/lib/data/categorias-oax';
import BusinessCard from '@/components/business-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { Business } from '@/lib/data';
import { PLANES, PlanId } from '@/config/plans';
import BusinessesMap from './businesses-map';

// Define un orden de prioridad para los planes
const planPriority: Record<PlanId, number> = {
  oro: 1,
  codapo: 1, // Mismo nivel que oro
  plata: 2,
  bronce: 3,
  trueque: 4,
  gratis: 5,
};

export default function DirectorioPage() {
  const [allBusinesses, setAllBusinesses] = useState<Business[]>([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedMunicipality, setSelectedMunicipality] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const fetchBusinesses = async () => {
      setLoading(true);
      try {
        const businessesQuery = query(collection(db, 'businesses'), where('status', '==', 'active'));
        const querySnapshot = await getDocs(businessesQuery);
        
        const businessesData = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
           const data = doc.data();
           const planId = (data.planId as PlanId) || 'gratis';
           return {
             id: doc.id,
             name: data.name || 'Nombre no disponible',
             description: data.description || 'Descripción no disponible.',
             category: CATEGORIAS_OAX.find(c => c.slug === data.categoryId)?.nombre || data.categoryId || 'Sin categoría',
             categoryId: data.categoryId || '',
             image: 'business-1',
             rating: (data.name?.length % 3) + 2.5, // Mock rating
             reviewsCount: Math.floor(((data.name?.length % 3) + 2.5) * 13), // Mock reviews
             regionId: data.location?.region || '',
             municipalityId: data.location?.municipality || '',
             planId: planId,
             isFeatured: PLANES[planId]?.features.publicacionDestacada || false,
             latitude: data.location?.lat || 0,
             longitude: data.location?.lng || 0,
           } as Business;
        });

        // Ordenar negocios por prioridad de plan
        businessesData.sort((a, b) => {
            const priorityA = planPriority[a.planId] || 99;
            const priorityB = planPriority[b.planId] || 99;
            return priorityA - priorityB;
        });
        
        setAllBusinesses(businessesData);
        setFilteredBusinesses(businessesData);
      } catch (error) {
        console.error("Error fetching businesses: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBusinesses();
  }, []);

  // useEffect para manejar el filtrado cuando cambian las selecciones
  useEffect(() => {
    let filtered = allBusinesses;

    if (selectedRegion && selectedRegion !== 'all') {
      filtered = filtered.filter((business) => business.regionId === selectedRegion);
    }
    if (selectedMunicipality && selectedMunicipality !== 'all') {
      filtered = filtered.filter(
        (business) => business.municipalityId === selectedMunicipality
      );
    }
    if (selectedCategory && selectedCategory !== 'all') {
      filtered = filtered.filter(
        (business) => business.categoryId === selectedCategory
      );
    }
    
    // Mantener el orden de prioridad al filtrar
    filtered.sort((a, b) => {
        const priorityA = planPriority[a.planId] || 99;
        const priorityB = planPriority[b.planId] || 99;
        return priorityA - priorityB;
    });

    setFilteredBusinesses(filtered);
  }, [selectedRegion, selectedMunicipality, selectedCategory, allBusinesses]);


  const handleRegionChange = (value: string) => {
    setSelectedRegion(value);
    setSelectedMunicipality('all'); // Reset municipality when region changes
  };

  const handleMunicipalityChange = (value: string) => {
    setSelectedMunicipality(value);
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
  };

  const availableMunicipalities =
    selectedRegion && selectedRegion !== 'all'
      ? municipalities.filter((m) => m.regionId === selectedRegion)
      : [];

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-center font-headline text-4xl font-bold text-foreground">
        Directorio de Negocios
      </h1>

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Select
          value={selectedRegion}
          onValueChange={handleRegionChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Todas las regiones" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las regiones</SelectItem>
            {regions.map((region) => (
              <SelectItem key={region.id} value={region.id}>
                {region.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedMunicipality}
          onValueChange={handleMunicipalityChange}
          disabled={!availableMunicipalities.length}
        >
          <SelectTrigger>
            <SelectValue placeholder="Todos los municipios" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los municipios</SelectItem>
            {availableMunicipalities.map((municipality) => (
              <SelectItem key={municipality.id} value={municipality.id}>
                {municipality.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedCategory}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Todas las categorías" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {CATEGORY_OPTIONS.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="lg:h-[calc(100vh-200px)] lg:sticky top-20">
          <BusinessesMap businesses={filteredBusinesses} />
        </div>

        <div>
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {Array.from({ length: 8 }).map((_, index) => (
                    <div key={index} className="space-y-4">
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                ))}
            </div>
          ) : filteredBusinesses.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {filteredBusinesses.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center text-muted-foreground">
              <h3 className="text-xl font-semibold">No se encontraron negocios</h3>
              <p>No hay negocios que coincidan con los filtros seleccionados.</p>
            </div>
          )}
        </div>
       </div>
    </div>
  );
}
