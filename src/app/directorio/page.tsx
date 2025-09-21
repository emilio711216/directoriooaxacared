import { businesses } from '@/lib/data';
import BusinessCard from '@/components/business-card';

export default function DirectorioPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-12 text-center font-headline text-4xl font-bold text-foreground">
        Directorio de Negocios
      </h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {businesses.map((business) => (
          <BusinessCard key={business.id} business={business} />
        ))}
      </div>
    </div>
  );
}
