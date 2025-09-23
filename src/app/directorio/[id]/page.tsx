
import { doc, getDoc, collection, query, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, Phone, Globe, Info, CreditCard, Star, MessageSquare, Instagram, Facebook, Camera, ThumbsUp, Share2, CalendarClock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import BusinessMap from './business-map';
import { CATEGORIAS_OAX } from '@/lib/data/categorias-oax';
import StarRating from '@/components/star-rating';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { PLANES, PlanId } from '@/config/plans';
import ReviewTagger from './review-tagger';
import ViewTracker from './view-tracker';
import ShareButtons from './share-buttons';
import EventCard from '@/components/event-card';


const XIcon = () => (
  <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 7.184L18.901 1.153zm-1.653 19.57h2.608L6.892 2.593H4.032l13.216 18.13z"/>
  </svg>
)
const TikTokIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-3.09.01-6.18.02-9.28.01-1.3-.02-2.6-.04-3.9-.01-.21.11-.42.31-.51.04-.02.08-.02.12-.02z"/>
    </svg>
)
const WhatsappIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52s-.67-.816-.917-1.103c-.247-.287-.494-.248-.67.025-.174.273-.767.917-.94 1.103-.173.186-.347.297-.52.297-.172 0-.346-.05-.494-.05-1.017.025-1.875.223-2.525.867-1.125 1.125-1.625 2.7-1.625 4.35 0 2.012 1.05 3.738 2.4 5.187 1.52 1.6 3.46 2.65 5.75 3.25.61.15 1.16.223 1.65.223.67 0 1.25-.125 1.65-.25.51-.15 1.48-.625 1.8-1.25s.625-1.25.7-1.5c.075-.25.075-.475.025-.625-.05-.15-.175-.25-.375-.4z"/>
    </svg>
)

const defaultCoverImage = 'https://i.imgur.com/jtXw1qO.png';

async function getBusiness(id: string) {
  const docRef = doc(db, 'businesses', id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();

    // Fetch events subcollection
    const eventsQuery = query(collection(db, 'businesses', id, 'events'), orderBy('startDate', 'asc'));
    const eventsSnapshot = await getDocs(eventsQuery);
    const events = eventsSnapshot.docs.map(doc => {
        const eventData = doc.data();
        // Convert Firestore Timestamps to serializable dates
        return {
            id: doc.id,
            ...eventData,
            startDate: (eventData.startDate as Timestamp).toDate().toISOString(),
            endDate: (eventData.endDate as Timestamp).toDate().toISOString(),
            createdAt: eventData.createdAt ? (eventData.createdAt as Timestamp).toDate().toISOString() : null,
        }
    });

    // Simulamos un rating para la UI
    const mockRating = (data.businessName.length % 4) + 1.5;

    return {
        id: docSnap.id,
        name: data.businessName || 'Nombre no disponible',
        description: data.description || '',
        category: CATEGORIAS_OAX.find(c => c.slug === data.categoryId)?.nombre || data.categoryId || 'Sin categoría',
        tags: data.tags || [],
        address: data.address || '',
        latitude: data.latitude || 0,
        longitude: data.longitude || 0,
        hours: data.hours || [],
        services: data.services || [],
        paymentMethods: data.paymentMethods || [],
        rating: mockRating, // Rating simulado
        reviewsCount: Math.floor(mockRating * 13), // Reviews simuladas
        phone: data.phone || null,
        website: data.website || null,
        whatsapp: data.whatsapp || null,
        telegram: data.telegram || null,
        facebook: data.facebook || null,
        instagram: data.instagram || null,
        x: data.x || null,
        tiktok: data.tiktok || null,
        logoUrl: data.logoUrl || null,
        coverImageUrl: data.coverImageUrl || null,
        galleryImageUrls: data.galleryImageUrls || [],
        planId: (data.planId as PlanId) || 'gratis',
        events: events,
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
  
  const plan = PLANES[business.planId];
  const allowSocialMedia = plan.features.accesoRedesSociales;
  const allowDirectContact = plan.features.botonContactoDirecto;

  const socialLinks = [
    { value: business.whatsapp, href: `https://wa.me/${business.whatsapp}`, icon: WhatsappIcon, label: "WhatsApp", allowed: allowDirectContact, color: "text-green-500 hover:text-green-600" },
    { value: business.telegram, href: `https://t.me/${business.telegram}`, icon: MessageSquare, label: "Telegram", allowed: allowDirectContact, color: "text-sky-500 hover:text-sky-600" },
    { value: business.facebook, href: business.facebook, icon: Facebook, label: "Facebook", allowed: allowSocialMedia, color: "text-blue-600 hover:text-blue-700" },
    { value: business.instagram, href: business.instagram, icon: Instagram, label: "Instagram", allowed: allowSocialMedia, color: "text-pink-600 hover:text-pink-700" },
    { value: business.x, href: business.x, icon: XIcon, label: "X", allowed: allowSocialMedia, color: "text-gray-800 dark:text-gray-200 hover:text-black dark:hover:text-white" },
    { value: business.tiktok, href: business.tiktok, icon: TikTokIcon, label: "TikTok", allowed: allowSocialMedia, color: "text-gray-800 dark:text-gray-200 hover:text-black dark:hover:text-white" },
  ].filter(link => link.value && link.href && link.allowed);

  const coverImage = business.coverImageUrl || defaultCoverImage;

  return (
    <div className="container mx-auto px-4 py-12">
      <ViewTracker businessId={params.id} />
      {/* Hero Section */}
      <section className="relative h-72 w-full rounded-lg overflow-hidden text-white mb-8">
        <Image
            src={coverImage}
            alt={business.name}
            fill
            className="object-cover"
            priority
          />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="relative z-10 flex h-full flex-col items-end justify-between p-8 gap-6 md:flex-row">
            <div className="flex flex-row items-end gap-6 w-full">
                {business.logoUrl && (
                    <div className="relative h-32 w-32 rounded-md border-4 border-background shadow-lg overflow-hidden flex-shrink-0 -mb-10">
                        <Image
                            src={business.logoUrl}
                            alt={`Logo de ${business.name}`}
                            fill
                            className="object-cover"
                        />
                    </div>
                )}
                <div className="flex flex-col">
                    <Badge variant="secondary" className="mb-2 text-md self-start">
                        {business.category}
                    </Badge>
                    <h1 className="font-headline text-5xl font-bold tracking-tight text-white shadow-black [text-shadow:0_2px_4px_var(--tw-shadow-color)]">
                        {business.name}
                    </h1>
                    <div className="flex items-center gap-4 mt-2">
                        <StarRating rating={business.rating} />
                        <span className="text-sm text-white/90">
                            ({business.reviewsCount} reseñas)
                        </span>
                    </div>
                </div>
            </div>
        </div>
      </section>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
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

            {business.events && business.events.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CalendarClock className="text-primary" />
                            <span>Próximos Eventos</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {business.events.map((event: any) => (
                           <EventCard key={event.id} event={event} />
                        ))}
                    </CardContent>
                </Card>
            )}

            {business.galleryImageUrls && business.galleryImageUrls.length > 0 && (
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Camera className="text-primary" />
                            <span>Galería</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Carousel
                            opts={{
                            align: "start",
                            }}
                            className="w-full"
                        >
                            <CarouselContent>
                                {business.galleryImageUrls.map((img: {url: string}, index: number) => (
                                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                                    <div className="p-1">
                                         <div className="relative aspect-video w-full rounded-md overflow-hidden">
                                            <Image src={img.url} alt={`Galería ${business.name} ${index + 1}`} fill className="object-cover" />
                                         </div>
                                    </div>
                                </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="ml-12 hidden sm:flex" />
                            <CarouselNext className="mr-12 hidden sm:flex" />
                        </Carousel>
                    </CardContent>
                </Card>
            )}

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

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ThumbsUp className="text-primary" />
                        <span>Opiniones de la Comunidad</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ReviewTagger businessId={business.id} />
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
                    
                    {allowDirectContact && business.phone && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone size={16} className="text-primary" />
                            <a href={`tel:${business.phone}`} className="hover:text-primary">{business.phone}</a>
                        </div>
                    )}
                    {business.website && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Globe size={16} className="text-sky-500" />
                        <a href={business.website} target="_blank" rel="noopener noreferrer" className="hover:text-sky-600 truncate">{business.website}</a>
                     </div>
                    )}
                    
                    {socialLinks.length > 0 && (
                        <div className="space-y-2 pt-4 border-t">
                            {socialLinks.map(link => (
                                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 text-muted-foreground ${link.color}`}>
                                    <link.icon />
                                    <span>{link.label}</span>
                                </a>
                            ))}
                        </div>
                    )}

                    <div className="space-y-2 pt-4 border-t">
                        <h4 className="font-semibold flex items-center gap-2">
                            <Share2 size={16}/>
                            <span>Compartir</span>
                        </h4>
                        <ShareButtons businessName={business.name} businessId={business.id} />
                    </div>
                </CardContent>
           </Card>
            <Card>
                 <CardHeader>
                     <h4 className="font-semibold flex items-center gap-2">
                        <Clock size={16}/>
                        <span>Horario de Atención</span>
                     </h4>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-1.5 text-sm text-muted-foreground">
                        {business.hours?.map((h: any) => (
                            <li key={h.day} className="flex justify-between items-center">
                                <span>{h.day}</span>
                                <span className="font-medium text-foreground">{h.isOpen ? `${h.open || ''} - ${h.close || ''}` : 'Cerrado'}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}

    
