
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, Phone, Globe, Info, CreditCard, Star } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import BusinessMap from './business-map';
import { CATEGORY_OPTIONS } from '@/lib/data/categorias-oax';
import StarRating from '@/components/star-rating';


async function getBusiness(id: string) {
  const docRef = doc(db, 'businesses', id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    // Simulamos un rating para la UI
    const mockRating = (data.businessName.length % 4) + 1.5;

    return {
        id: docSnap.id,
        name: data.businessName || 'Nombre no disponible',
        description: data.description || '',
        category: CATEGORY_OPTIONS.find(c => c.value === data.categoryId)?.label || data.categoryId || 'Sin categoría',
        tags: data.tags || [],
        address: data.address || '',
        latitude: data.latitude || 0,
        longitude: data.longitude || 0,
        hours: data.hours || [],
        services: data.services || [],
        paymentMethods: data.paymentMethods || [],
        rating: mockRating, // Rating simulado
        reviewsCount: Math.floor(mockRating * 13) // Reviews simuladas
    };
  } else {
    return null;
  }
}

export default async function BusinessDetailPage({ params }: { params: { id: string } }) {
  const business = await getBusiness(params.id);

  if (!business) {
    notFound();
  }

  const heroImage = PlaceHolderImages.find((img) => img.id === 'business-1');

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <section className="relative h-72 w-full rounded-lg overflow-hidden text-white mb-8">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={business.name}
            fill
            className="object-cover"
            data-ai-hint={heroImage.imageHint}
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="relative z-10 flex h-full flex-col items-start justify-end p-8">
            <Badge variant="secondary" className="mb-2 text-lg">
                {business.category}
            </Badge>
            <h1 className="font-headline text-5xl font-bold tracking-tight">
                {business.name}
            </h1>
            <div className="flex items-center gap-4 mt-2">
                <StarRating rating={business.rating} />
                <span className="text-sm text-white/90">
                    ({business.reviewsCount} reseñas)
                </span>
            </div>
        </div>
      </section>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Info className="text-primary" />
                        <span>Acerca de este negocio</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{business.description}</p>
                    {business.tags && business.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                            {business.tags.map((tag: string) => (
                                <Badge key={tag} variant="outline">{tag}</Badge>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="text-primary" />
                        <span>Horario de Atención</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-2 text-muted-foreground">
                        {business.hours?.map((h: any) => (
                            <li key={h.day} className="flex justify-between">
                                <span>{h.day}</span>
                                <span className="font-medium text-foreground">{h.isOpen ? `${h.open || 'N/A'} - ${h.close || 'N/A'}` : 'Cerrado'}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard className="text-primary" />
                        <span>Servicios y Amenidades</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                   <div>
                        <h4 className="font-semibold mb-2">Métodos de Pago</h4>
                        <ul className="space-y-1 text-muted-foreground list-disc list-inside">
                           {business.paymentMethods.length > 0 ? (
                                business.paymentMethods.map((p: string) => <li key={p} className="capitalize">{p.replace(/_/g, ' ')}</li>)
                           ) : <li>No especificado</li>}
                        </ul>
                   </div>
                    <div>
                        <h4 className="font-semibold mb-2">Servicios</h4>
                        <ul className="space-y-1 text-muted-foreground list-disc list-inside">
                           {business.services.length > 0 ? (
                            business.services.map((s: string) => <li key={s} className="capitalize">{s.replace(/-/g, ' ')}</li>)
                           ) : <li>No especificado</li>}
                        </ul>
                   </div>
                </CardContent>
            </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
           <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MapPin className="text-primary" />
                        <span>Ubicación y Contacto</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="h-64 w-full rounded-md overflow-hidden">
                        <BusinessMap latitude={business.latitude} longitude={business.longitude} />
                     </div>
                    <p className="text-muted-foreground">{business.address}</p>
                     <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone size={16} />
                        <span>(951) 123-4567 (Simulado)</span>
                     </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Globe size={16} />
                        <span>www.sitioweb.com (Simulado)</span>
                     </div>
                </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
