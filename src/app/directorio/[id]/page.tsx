
import { doc, getDoc, collection, query, orderBy, getDocs, Timestamp, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, Phone, Globe, Info, CreditCard, Star, MessageSquare, Instagram, Facebook, Camera, ThumbsUp, Share2, Briefcase, Ticket, Calendar as CalendarIcon, ExternalLink } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PLANES, PlanId } from '@/config/plans';
import ReviewTagger from './review-tagger';
import ViewTracker from './view-tracker';
import ShareButtons from './share-buttons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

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

const defaultCoverImage = 'https://i.imgur.com/jtXw1qO.png';

// Helper para convertir Timestamps de forma segura
const convertTimestamps = (data: any) => {
  const convertedData = { ...data };
  for (const key in convertedData) {
    if (convertedData[key] instanceof Timestamp) {
      convertedData[key] = convertedData[key].toDate();
    }
  }
  return convertedData;
};

async function getBusiness(id: string) {
  const docRef = doc(db, 'businesses', id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    const businessId = docSnap.id;

    // Fetch jobs
    const jobsQuery = query(collection(db, `businesses/${businessId}/jobs`), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
    const jobsSnapshot = await getDocs(jobsQuery);
    const jobs = jobsSnapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) }));

    // Fetch coupons
    const couponsQuery = query(collection(db, `businesses/${businessId}/coupons`), where('status', '==', 'active'), where('expiresAt', '>', Timestamp.now()), orderBy('expiresAt', 'asc'));
    const couponsSnapshot = await getDocs(couponsQuery);
    const coupons = couponsSnapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) }));

    // Fetch events
    const eventsQuery = query(collection(db, `businesses/${businessId}/events`), where('status', '==', 'active'), where('startDate', '>', Timestamp.now()), orderBy('startDate', 'asc'));
    const eventsSnapshot = await getDocs(eventsQuery);
    const events = eventsSnapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) }));

    const mockRating = (data.businessName?.length % 4) + 1.5;

    return {
        id: businessId,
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
        rating: mockRating,
        reviewsCount: Math.floor(mockRating * 13),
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
        jobs,
        coupons,
        events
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

  const coverImage = business.coverImageUrl || defaultCoverImage;
  
  const tabs = [
      { name: 'Empleos', data: business.jobs, icon: Briefcase },
      { name: 'Cupones', data: business.coupons, icon: Ticket },
      { name: 'Eventos', data: business.events, icon: CalendarIcon },
  ].filter(tab => tab.data && tab.data.length > 0);

  return (
    <div className="container mx-auto px-4 py-12">
      <ViewTracker businessId={params.id} />
      {/* Header section */}
      <section className="relative h-72 w-full rounded-lg overflow-hidden text-white mb-8">
        <Image src={coverImage} alt={business.name} fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="relative z-10 flex h-full flex-col items-end justify-between p-8 gap-6 md:flex-row">
            <div className="flex flex-row items-end gap-6 w-full">
                {business.logoUrl && (
                    <div className="relative h-32 w-32 rounded-md border-4 border-background shadow-lg overflow-hidden flex-shrink-0 -mb-10">
                        <Image src={business.logoUrl} alt={`Logo de ${business.name}`} fill className="object-cover" />
                    </div>
                )}
                <div className="flex flex-col">
                    <Badge variant="secondary" className="mb-2 text-md self-start">{business.category}</Badge>
                    <h1 className="font-headline text-5xl font-bold tracking-tight text-white shadow-black [text-shadow:0_2px_4px_var(--tw-shadow-color)]">{business.name}</h1>
                    <div className="flex items-center gap-4 mt-2">
                        <StarRating rating={business.rating} />
                        <span className="text-sm text-white/90">({business.reviewsCount} reseñas)</span>
                    </div>
                </div>
            </div>
        </div>
      </section>
      
      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
        <div className="md:col-span-2 space-y-8">
            <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Info className="text-primary" /><span>Acerca de este negocio</span></CardTitle></CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{business.description || 'No hay descripción disponible.'}</p>
                    {business.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                            {business.tags.map((tag: string) => <Badge key={tag} variant="outline">{tag}</Badge>)}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* TABS SECTION */}
            {tabs.length > 0 && (
                <Tabs defaultValue={tabs[0].name} className="w-full">
                    <TabsList className={`grid w-full grid-cols-${tabs.length}`}>
                       {tabs.map(tab => (
                           <TabsTrigger key={tab.name} value={tab.name}><tab.icon className="mr-2 h-4 w-4"/>{tab.name}</TabsTrigger>
                       ))}
                    </TabsList>

                    {/* Jobs Content */}
                    <TabsContent value="Empleos">
                        <Card>
                            <CardHeader><CardTitle>Vacantes de Empleo Disponibles</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                {business.jobs?.length > 0 ? business.jobs.map((job: any) => (
                                    <div key={job.id} className="p-4 rounded-md border bg-card/50 flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold">{job.title || 'Puesto no especificado'}</h3>
                                            {job.jobType && <p className="text-sm text-muted-foreground capitalize">{job.jobType.replace('-', ' ')}</p>}
                                            {job.salary && <p className="text-sm font-medium text-primary">{job.salary}</p>}
                                        </div>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`/comunidad/empleos#${job.id}`}>Ver Más <ExternalLink className="ml-2 h-4 w-4"/></Link>
                                        </Button>
                                    </div>
                                )) : <p className="text-muted-foreground text-center py-4">Este negocio no tiene vacantes activas.</p>}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Coupons Content */}
                    <TabsContent value="Cupones">
                         <Card>
                            <CardHeader><CardTitle>Cupones y Promociones</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                {business.coupons?.length > 0 ? business.coupons.map((coupon: any) => (
                                    <div key={coupon.id} className="p-4 rounded-md border bg-card/50">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-semibold">{coupon.title || 'Cupón sin título'}</h3>
                                                {coupon.description && <p className="text-sm text-muted-foreground">{coupon.description}</p>}
                                                {coupon.expiresAt && <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">Expira: {format(coupon.expiresAt, "d 'de' LLLL 'de' yyyy", { locale: es })}</p>}
                                            </div>
                                            {coupon.code && <Badge variant="secondary" className="font-mono text-md h-fit">{coupon.code}</Badge>}
                                        </div>
                                    </div>
                                )) : <p className="text-muted-foreground text-center py-4">Este negocio no tiene cupones activos.</p>}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Events Content */}
                    <TabsContent value="Eventos">
                         <Card>
                            <CardHeader><CardTitle>Próximos Eventos</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                {business.events?.length > 0 ? business.events.map((event: any) => (
                                     <div key={event.id} className="p-4 rounded-md border bg-card/50 flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold">{event.title || 'Evento sin título'}</h3>
                                            {event.location && <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1"><MapPin size={14}/> {event.location}</p>}
                                            {event.startDate && <p className="text-sm text-primary font-medium flex items-center gap-2 mt-1"><CalendarIcon size={14}/> {format(event.startDate, "d 'de' LLLL, h:mm a", { locale: es })}</p>}
                                        </div>
                                        {event.url && 
                                            <Button variant="outline" size="sm" asChild>
                                                <a href={event.url} target="_blank" rel="noopener noreferrer">Ver Más <ExternalLink className="ml-2 h-4 w-4"/></a>
                                            </Button>}
                                    </div>
                                )) : <p className="text-muted-foreground text-center py-4">Este negocio no tiene eventos próximos.</p>}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            )}
            
            {/* Other cards */}
            {business.galleryImageUrls?.length > 0 && (
                 <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Camera className="text-primary" /><span>Galería</span></CardTitle></CardHeader>
                    <CardContent>
                        <Carousel opts={{ align: "start" }} className="w-full">
                            <CarouselContent>
                                {business.galleryImageUrls.map((img: {url: string}, index: number) => (
                                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                                    <div className="p-1"><div className="relative aspect-video w-full rounded-md overflow-hidden"><Image src={img.url} alt={`Galería ${business.name} ${index + 1}`} fill className="object-cover" /></div></div>
                                </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="ml-12 hidden sm:flex" /><CarouselNext className="mr-12 hidden sm:flex" />
                        </Carousel>
                    </CardContent>
                </Card>
            )}
            <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="text-primary" /><span>Servicios y Amenidades</span></CardTitle></CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                   <div>
                        <h4 className="font-semibold mb-2">Métodos de Pago</h4>
                        <ul className="space-y-1 text-muted-foreground list-disc list-inside">
                           {business.paymentMethods?.length > 0 ? (business.paymentMethods.map((p: string) => <li key={p} className="capitalize">{p?.replace(/_/g, ' ')}</li>)) : <li>No especificado</li>}
                        </ul>
                   </div>
                    <div>
                        <h4 className="font-semibold mb-2">Servicios</h4>
                        <ul className="space-y-1 text-muted-foreground list-disc list-inside">
                           {business.services?.length > 0 ? (business.services.map((s: string) => <li key={s} className="capitalize">{s?.replace(/-/g, ' ')}</li>)) : <li>No especificado</li>}
                        </ul>
                   </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><ThumbsUp className="text-primary" /><span>Opiniones de la Comunidad</span></CardTitle></CardHeader>
                <CardContent><ReviewTagger businessId={business.id} /></CardContent>
            </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
           <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="text-primary" /><span>Ubicación y Contacto</span></CardTitle></CardHeader>
                <CardContent className="space-y-4">
                     <div className="h-64 w-full rounded-md overflow-hidden"><BusinessMap latitude={business.latitude} longitude={business.longitude} /></div>
                    <p className="text-muted-foreground">{business.address}</p>
                    {plan.features.botonContactoDirecto && business.phone && (
                        <div className="flex items-center gap-2 text-muted-foreground"><Phone size={16} className="text-primary" /><a href={`tel:${business.phone}`} className="hover:text-primary">{business.phone}</a></div>
                    )}
                    {business.website && (
                      <div className="flex items-center gap-2 text-muted-foreground"><Globe size={16} className="text-sky-500" /><a href={business.website} target="_blank" rel="noopener noreferrer" className="hover:text-sky-600 truncate">{business.website}</a></div>
                    )}
                    <div className="space-y-2 pt-4 border-t"><h4 className="font-semibold flex items-center gap-2"><Share2 size={16}/><span>Compartir</span></h4><ShareButtons businessName={business.name} businessId={business.id} /></div>
                </CardContent>
           </Card>
            <Card>
                 <CardHeader><h4 className="font-semibold flex items-center gap-2"><Clock size={16}/><span>Horario de Atención</span></h4></CardHeader>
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
