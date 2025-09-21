'use client';

import { useState } from 'react';
import { businesses, categories, regions, municipalities } from '@/lib/data';
import BusinessCard from '@/components/business-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function DirectorioPage() {
  const [filteredBusinesses, setFilteredBusinesses] = useState(businesses);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedMunicipality, setSelectedMunicipality] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const handleFilterChange = (
    region: string,
    municipality: string,
    category: string
  ) => {
    setSelectedRegion(region);
    setSelectedMunicipality(municipality);
    setSelectedCategory(category);

    let filtered = businesses;

    if (region) {
      filtered = filtered.filter((business) => business.regionId === region);
    }
    if (municipality) {
      filtered = filtered.filter(
        (business) => business.municipalityId === municipality
      );
    }
    if (category) {
      filtered = filtered.filter(
        (business) => business.categoryId === category
      );
    }

    setFilteredBusinesses(filtered);
  };

  const availableMunicipalities = selectedRegion
    ? municipalities.filter((m) => m.regionId === selectedRegion)
    : municipalities;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-center font-headline text-4xl font-bold text-foreground">
        Directorio de Negocios
      </h1>

      <div className="mb-12 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Select
          value={selectedRegion}
          onValueChange={(value) =>
            handleFilterChange(value, '', selectedCategory)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todas las regiones" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todas las regiones</SelectItem>
            {regions.map((region) => (
              <SelectItem key={region.id} value={region.id}>
                {region.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedMunicipality}
          onValueChange={(value) =>
            handleFilterChange(selectedRegion, value, selectedCategory)
          }
          disabled={!selectedRegion && municipalities.length === 0}
        >
          <SelectTrigger>
            <SelectValue placeholder="Todos los municipios" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todos los municipios</SelectItem>
            {availableMunicipalities.map((municipality) => (
              <SelectItem key={municipality.id} value={municipality.id}>
                {municipality.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedCategory}
          onValueChange={(value) =>
            handleFilterChange(selectedRegion, selectedMunicipality, value)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todas las categorías" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todas las categorías</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredBusinesses.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredBusinesses.map((business) => (
            <BusinessCard key={business.id} business={business} />
          ))}
        </div>
      ) : (
        <div className="text-center text-muted-foreground">
          No se encontraron negocios que coincidan con los filtros
          seleccionados.
        </div>
      )}
    </div>
  );
}
