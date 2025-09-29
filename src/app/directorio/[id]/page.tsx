
'use client';

import { useEffect, useState, Suspense } from 'react';
import { doc, getDoc, collection, query, orderBy, getDocs, DocumentData, Timestamp, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { notFound, useSearchParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, Phone, Globe, Info, CreditCard, Star, MessageSquare, Instagram, Facebook, Camera, ThumbsUp, Share2, Briefcase, Ticket, Calendar as CalendarIcon, ExternalLink, AlignLeft, CheckSquare, Handshake, Scissors, Tag, QrCode, BookMarked, Building } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import BusinessMap from './business-map';
import { CATEGORIAS_OAX, getSubcategoryOptions } from '@/lib/data/categorias-oax';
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
import { format, formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { jobBenefitsOptions } from '@/schemas/job.schema';
import QRCode from 'qrcode.react';
import BookingCalendar from './booking-calendar';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';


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

const PageContent = ({ params }: { params: { id: string } }) => {
  const searchParams = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';

  const [business, setBusiness] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  const [selectedCoupon, setSelectedCoupon] = useState<any | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [pageUrl, setPageUrl] = useState('');

  useEffect(() => {
    // Ensure this runs only on the client
    setPageUrl(window.location.href);
  }, []);

  useEffect(() => {
    if (!params.id) {
        setLoading(false);
        notFound(); // if no ID, then it's a 404
        return;
    };

    async function getBusiness() {
        setLoading(true);
        try {
            const docRef = doc(db, 'businesses', params.id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                
                // Si no está activo y no es preview, no mostrar
                if (data.status !== 'active' && !isPreview) {
                    setBusiness(null);
                    setLoading(false);
                    return;
                }
                
                const businessId = docSnap.id;

                const jobsQuery = query(collection(db, `businesses/${businessId}/jobs`), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
                const jobsSnapshot = await getDocs(jobsQuery);
                const jobs = jobsSnapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) }));

                const couponsQuery = query(collection(db, `businesses/${businessId}/coupons`), where('status', '==', 'active'), where('expiresAt', '>', Timestamp.now()), orderBy('expiresAt', 'asc'));
                const couponsSnapshot = await getDocs(couponsQuery);
                const coupons = couponsSnapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) }));

                const eventsQuery = query(
                    collection(db, `businesses/${businessId}/events`), 
                    where('status', '==', 'active'),
                    where('startDate', '>', Timestamp.now()),
                    orderBy('startDate', 'asc')
                );
                const eventsSnapshot = await getDocs(eventsQuery);
                const events = eventsSnapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) }));

                const mockRating = (data.name?.length % 4) + 1.5;

                setBusiness({
                    id: businessId,
                    ...data,
                    name: data.name || 'Nombre no disponible',
                    category: CATEGORIAS_OAX.find(c => c.slug === data.categoryId)?.nombre || data.categoryId || 'Sin categoría',
                    subcategories: data.subcategories || [],
                    rating: mockRating,
                    reviewsCount: Math.floor(mockRating * 13),
                    jobs,
                    coupons,
                    events,
                });
            } else {
                setBusiness(null); // Explicitly set to null if not found
            }
        } catch (error) {
            console.error("Error fetching business:", error);
            setBusiness(null);
        } finally {
            setLoading(false);
        }
    }
    getBusiness();
  }, [params.id, isPreview]);

  // After loading, if business is still null, then it's a real 404
  if (!loading && !business) {
    notFound();
  }

  if (loading) {
    return (
        <div className="container mx-auto px-4 py-12">
            <Skeleton className="h-72 w-full rounded-lg mb-8" />
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
                <div className="md:col-span-2 space-y-8">
                     <Skeleton className="h-48 w-full" />
                     <Skeleton className="h-48 w-full" />
                </div>
                <div className="space-y-6">
                    <Skeleton className="h-96 w-full" />
                </div>
             </div>
        </div>
    );
  }

  const plan = PLANES[(business.planId as PlanId) || 'gratis'];
  const coverImage = business.images?.coverUrl || defaultCoverImage;
  const tabs = [
      { name: 'Empleos', data: business.jobs, icon: Briefcase },
      { name: 'Cupones', data: business.coupons, icon: Ticket },
      { name: 'Eventos', data: business.events, icon: CalendarIcon },
  ].filter(tab => tab.data && tab.data.length > 0);
  
  const getBenefitLabel = (benefitId: string) => {
    return jobBenefitsOptions.find(opt => opt.id === benefitId)?.label || benefitId;
  }
  
  const subcategoryLabels = business.subcategories?.map((slug: string) => getSubcategoryOptions(business.categoryId).find(s => s.value === slug)?.label).filter(Boolean);

  return (
    <div className="container mx-auto px-4 py-12">
      {!isPreview && <Suspense fallback={null}><ViewTracker businessId={params.id} /></Suspense>}

      {isPreview && (
        <Alert variant="default" className="mb-8 border-yellow-500 bg-yellow-50 text-yellow-900">
            <Info className="h-4 w-4 !text-yellow-600" />
            <AlertTitle>Modo de Previsualización</AlertTitle>
            <AlertDescription>
                Estás viendo una vista previa de cómo se verá tu negocio. Esta página no es visible públicamente todavía.
            </AlertDescription>
        </Alert>
      )}
      
      {/* Header section */}
      <section className="relative h-72 w-full rounded-lg overflow-hidden text-white mb-8">
        <Image src={coverImage} alt={business.name} fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="relative z-10 flex h-full flex-col items-end justify-between p-8 gap-6 md:flex-row">
            <div className="flex flex-row items-end gap-6 w-full">
                {business.images?.logoUrl && (
                    <div className="relative h-32 w-32 rounded-md border-4 border-background shadow-lg overflow-hidden flex-shrink-0 -mb-10">
                        <Image src={business.images.logoUrl} alt={`Logo de ${business.name}`} fill className="object-cover" />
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
             <div className="flex-shrink-0">
                <ShareButtons businessName={business.name} businessId={business.id} />
            </div>
        </div>
      </section>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
        <div className="md:col-span-2 space-y-8">
            <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Info className="text-primary" /><span>Acerca de este negocio</span></CardTitle></CardHeader>
                <CardContent>
                    <p className="text-muted-foreground whitespace-pre-wrap">{business.description || 'No hay descripción disponible.'}</p>
                    {(business.tags?.length > 0 || subcategoryLabels?.length > 0) && (
                        <div className="flex flex-wrap gap-2 mt-4">
                            {subcategoryLabels?.map((tag: string) => <Badge key={tag} variant="outline">{tag}</Badge>)}
                            {business.tags.map((tag: string) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                        </div>
                    )}
                </CardContent>
            </Card>

            {tabs.length > 0 && (
                <Tabs defaultValue={tabs[0].name} className="w-full">
                    <TabsList className={`grid w-full grid-cols-${tabs.length}`}>
                       {tabs.map(tab => (
                           <TabsTrigger key={tab.name} value={tab.name}><tab.icon className="mr-2 h-4 w-4"/>{tab.name}</TabsTrigger>
                       ))}
                    </TabsList>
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
                                        <Button variant="outline" size="sm" onClick={() => setSelectedJob(job)}>Ver Más</Button>
                                    </div>
                                )) : <p className="text-muted-foreground text-center py-4">Este negocio no tiene vacantes activas.</p>}
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="Cupones">
                         <Card>
                            <CardHeader><CardTitle>Cupones y Promociones</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                {business.coupons?.length > 0 ? business.coupons.map((coupon: any) => (
                                    <div key={coupon.id} className="p-4 rounded-md border bg-card/50 flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold">{coupon.title || 'Cupón sin título'}</h3>
                                            {coupon.description && <p className="text-sm text-muted-foreground">{coupon.description}</p>}
                                            {coupon.expiresAt && <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">Expira: {format(coupon.expiresAt, "d 'de' LLLL 'de' yyyy", { locale: es })}</p>}
                                        </div>
                                        <Button variant="outline" size="sm" onClick={() => setSelectedCoupon(coupon)}>Ver Detalles</Button>
                                    </div>
                                )) : <p className="text-muted-foreground text-center py-4">Este negocio no tiene cupones activos.</p>}
                            </CardContent>
                        </Card>
                    </TabsContent>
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
                                        <Button variant="outline" size="sm" onClick={() => setSelectedEvent(event)}>Ver Detalles</Button>
                                    </div>
                                )) : <p className="text-muted-foreground text-center py-4">Este negocio no tiene eventos próximos.</p>}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            )}

            {business.calendarSettings?.type && business.calendarSettings.type !== 'disabled' && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BookMarked className="text-primary" />
                            <span>
                                {business.calendarSettings.type === 'appointments'
                                    ? 'Agendar una Cita'
                                    : 'Hacer una Reservación'}
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                       <BookingCalendar 
                            calendarSettings={business.calendarSettings} 
                            businessId={business.id}
                            businessOwnerId={business.ownerId}
                        />
                    </CardContent>
                </Card>
            )}
            
            {business.images?.gallery?.length > 0 && (
                 <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Camera className="text-primary" /><span>Galería</span></CardTitle></CardHeader>
                    <CardContent>
                        <Carousel opts={{ align: "start" }} className="w-full">
                            <CarouselContent>
                                {business.images.gallery.map((img: {url: string}, index: number) => (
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
                <CardContent>
                    <ReviewTagger businessId={business.id} ownerId={business.ownerId} initialCounts={business.reviewTagCounts} />
                </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
           <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="text-primary" /><span>Ubicación y Contacto</span></CardTitle></CardHeader>
                <CardContent className="space-y-4">
                     <div className="h-64 w-full rounded-md overflow-hidden"><BusinessMap latitude={business.location?.lat} longitude={business.location?.lng} /></div>
                    <p className="text-muted-foreground">{business.location?.address}</p>
                    {plan.features.botonContactoDirecto && business.contact?.phone && (
                        <div className="flex items-center gap-2 text-muted-foreground"><Phone size={16} className="text-primary" /><a href={`tel:${business.contact.phone}`} className="hover:text-primary">{business.contact.phone}</a></div>
                    )}
                    {business.contact?.website && (
                      <div className="flex items-center gap-2 text-muted-foreground"><Globe size={16} className="text-sky-500" /><a href={business.contact.website} target="_blank" rel="noopener noreferrer" className="hover:text-sky-600 truncate">{business.contact.website}</a></div>
                    )}
                    {business.contact?.facebook && (
                      <div className="flex items-center gap-2 text-muted-foreground"><Facebook size={16} className="text-blue-600" /><a href={business.contact.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-blue-700 truncate">Facebook</a></div>
                    )}
                     {business.contact?.instagram && (
                      <div className="flex items-center gap-2 text-muted-foreground"><Instagram size={16} className="text-pink-600" /><a href={business.contact.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-pink-700 truncate">Instagram</a></div>
                    )}
                     {business.contact?.x && (
                      <div className="flex items-center gap-2 text-muted-foreground"><XIcon /><a href={business.contact.x} target="_blank" rel="noopener noreferrer" className="hover:text-foreground truncate">X (Twitter)</a></div>
                    )}
                     {business.contact?.tiktok && (
                      <div className="flex items-center gap-2 text-muted-foreground"><TikTokIcon /><a href={business.contact.tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-foreground truncate">TikTok</a></div>
                    )}
                </CardContent>
           </Card>
            <Card>
                 <CardHeader><h4 className="font-semibold flex items-center gap-2"><Clock size={16}/><span>Horario de Atención</span></h4></CardHeader>
                <CardContent>
                    <ul className="space-y-1.5 text-sm text-muted-foreground">
                        {business.schedule?.map((h: any) => (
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
      
      {/* Job Details Sheet */}
      <Sheet open={!!selectedJob} onOpenChange={(isOpen) => !isOpen && setSelectedJob(null)}>
        <SheetContent className="w-full max-w-lg overflow-y-auto">
            {selectedJob && (
                <>
                    <SheetHeader className="mb-6">
                        <SheetTitle className="text-2xl font-headline">{selectedJob.title}</SheetTitle>
                        <SheetDescription className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                                <Building size={14} />
                                <span>{business.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <MapPin size={14} />
                                <span>{selectedJob.location}</span>
                            </div>
                        </SheetDescription>
                    </SheetHeader>
                    <div className="space-y-6">
                        <div>
                            <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Info size={18}/> Salario y Jornada</h4>
                            <div className="flex flex-wrap gap-2">
                                 {selectedJob.jobType && <Badge variant="secondary" className="capitalize text-base py-1">{selectedJob.jobType.replace('-', ' ')}</Badge>}
                                {selectedJob.salary && <Badge variant="outline" className="text-base py-1">{selectedJob.salary}</Badge>}
                            </div>
                        </div>
                        <Separator/>
                        <div>
                            <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><AlignLeft size={18}/> Descripción del Puesto</h4>
                            <p className="text-muted-foreground whitespace-pre-wrap">{selectedJob.description}</p>
                        </div>
                         <Separator/>
                        <div>
                            <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><CheckSquare size={18}/> Requisitos</h4>
                            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                {selectedJob.skills?.map((skill: string) => <li key={skill}>{skill}</li>)}
                            </ul>
                        </div>
                        {selectedJob.benefits && selectedJob.benefits.length > 0 && (
                            <>
                             <Separator/>
                             <div>
                                <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Handshake size={18}/> Beneficios</h4>
                                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                   {selectedJob.benefits.map((benefit: string) => (
                                       <li key={benefit}>{getBenefitLabel(benefit)}</li>
                                   ))}
                                </ul>
                             </div>
                            </>
                        )}
                         <Separator/>
                        <div>
                            <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Briefcase size={18}/> Cómo aplicar</h4>
                            <div className="space-y-4">
                                {selectedJob.applyUrl && (
                                    <Button asChild className="w-full">
                                        <a href={selectedJob.applyUrl} target="_blank" rel="noopener noreferrer">
                                            Postularse en línea <ExternalLink className="ml-2 h-4 w-4"/>
                                        </a>
                                    </Button>
                                )}
                                {selectedJob.applyEmail && (
                                    <Button asChild variant="secondary" className="w-full">
                                        <a href={`mailto:${selectedJob.applyEmail}`}>
                                            Enviar correo <ExternalLink className="ml-2 h-4 w-4"/>
                                        </a>
                                    </Button>
                                )}
                                {selectedJob.contactInfo && (
                                     <div className="p-4 bg-muted/50 rounded-lg">
                                        <p className="text-muted-foreground whitespace-pre-wrap text-sm">{selectedJob.contactInfo}</p>
                                     </div>
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </SheetContent>
      </Sheet>

      {/* Coupon Details Sheet */}
      <Sheet open={!!selectedCoupon} onOpenChange={(isOpen) => !isOpen && setSelectedCoupon(null)}>
          <SheetContent className="w-full max-w-lg overflow-y-auto">
              {selectedCoupon && (
                  <>
                      <SheetHeader className="mb-6 text-center">
                          {business.images?.logoUrl && <div className="flex justify-center mb-4"><Image src={business.images.logoUrl} alt={`Logo de ${business.name}`} width={80} height={80} className="rounded-lg object-cover" /></div>}
                          <SheetTitle className="text-2xl font-headline">{selectedCoupon.title}</SheetTitle>
                          <SheetDescription>
                              Ofrecido por <span className="font-bold text-primary">{business.name}</span>
                          </SheetDescription>
                      </SheetHeader>
                       <div className="space-y-6">
                          <div className="text-center">
                               {selectedCoupon.discountValue && 
                                  <Badge variant="default" className="text-2xl h-auto py-2 px-4">{selectedCoupon.discountValue}{selectedCoupon.discountType === 'percentage' && '%'}</Badge>
                              }
                          </div>
                          <Separator/>
                          <div>
                              <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Info size={18}/> Descripción</h4>
                              <p className="text-muted-foreground whitespace-pre-wrap">{selectedCoupon.description}</p>
                          </div>
                          {selectedCoupon.code && (
                               <>
                                  <Separator/>
                                  <div>
                                      <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Tag size={18}/> Código de Descuento</h4>
                                      <p className="text-center font-mono text-2xl p-4 bg-secondary rounded-lg">{selectedCoupon.code}</p>
                                      <p className="text-xs text-center text-muted-foreground mt-2">Muestra este código en el establecimiento para validarlo.</p>
                                  </div>
                               </>
                          )}
                          <Separator/>
                          <div>
                              <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><QrCode size={18}/> Código QR</h4>
                              <div className="p-4 bg-white rounded-lg flex justify-center">
                                  <QRCode value={`${pageUrl}`} size={200} />
                              </div>
                              <p className="text-xs text-center text-muted-foreground mt-2">Escanea este código para volver a esta ficha.</p>
                          </div>
                          {selectedCoupon.conditions && (
                               <>
                                  <Separator/>
                                  <div>
                                      <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Scissors size={18}/> Términos y Condiciones</h4>
                                      <p className="text-muted-foreground whitespace-pre-wrap text-sm">{selectedCoupon.conditions}</p>
                                  </div>
                               </>
                          )}
                          {selectedCoupon.expiresAt && (
                              <>
                                  <Separator/>
                                  <div>
                                      <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Clock size={18}/> Validez</h4>
                                      <p className="text-muted-foreground">Este cupón es válido hasta el <span className="font-bold">{format(selectedCoupon.expiresAt, "d 'de' LLLL, yyyy", { locale: es })}</span>.</p>
                                  </div>
                              </>
                          )}
                       </div>
                  </>
              )}
          </SheetContent>
      </Sheet>

      {/* Event Details Sheet */}
       <Sheet open={!!selectedEvent} onOpenChange={(isOpen) => !isOpen && setSelectedEvent(null)}>
          <SheetContent className="w-full max-w-lg overflow-y-auto">
              {selectedEvent && (
                  <>
                      <SheetHeader className="mb-6">
                          <SheetTitle className="text-2xl font-headline">{selectedEvent.title}</SheetTitle>
                          <SheetDescription>
                              Organizado por <span className="font-bold text-primary">{business.name}</span>
                          </SheetDescription>
                      </SheetHeader>
                      <div className="space-y-6">
                          <div>
                              <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Clock size={18}/> Fecha y Hora</h4>
                              <p className="text-muted-foreground">
                                  Inicia: <span className="font-medium">{format(selectedEvent.startDate, "PPPP, h:mm a", { locale: es })}</span>
                              </p>
                              {selectedEvent.endDate && (
                                   <p className="text-muted-foreground">
                                      Termina: <span className="font-medium">{format(selectedEvent.endDate, "PPPP, h:mm a", { locale: es })}</span>
                                  </p>
                              )}
                          </div>
                          <Separator/>
                          <div>
                              <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><MapPin size={18}/> Ubicación</h4>
                              <p className="text-muted-foreground">{selectedEvent.location}</p>
                              {selectedEvent.isOnline && <Badge className="mt-2">Evento en Línea</Badge>}
                          </div>
                          <Separator/>
                           <div>
                              <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Info size={18}/> Sobre el evento</h4>
                              <p className="text-muted-foreground whitespace-pre-wrap">{selectedEvent.description}</p>
                          </div>

                          {selectedEvent.url && (
                              <SheetFooter className="mt-8">
                                  <Button asChild className="w-full">
                                      <a href={selectedEvent.url} target="_blank" rel="noopener noreferrer">Más Información / Registro <ExternalLink className="ml-2 h-4 w-4"/></a>
                                  </Button>
                              </SheetFooter>
                          )}
                      </div>
                  </>
              )}
          </SheetContent>
       </Sheet>

    </div>
  );
}

export default function BusinessDetailPage({ params }: { params: { id: string } }) {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center"><Skeleton className="h-72 w-full" /></div>}>
      <PageContent params={params} />
    </Suspense>
  )
}
