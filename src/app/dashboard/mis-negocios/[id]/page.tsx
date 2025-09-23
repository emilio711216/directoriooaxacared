
'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, collection, query, orderBy, getDocs, DocumentData, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  Edit,
  ThumbsUp,
  BarChart,
  ExternalLink,
  ArrowUpCircle,
  CalendarPlus,
  Ticket,
  Briefcase,
  CalendarDays,
  List,
  MoreVertical,
  Trash2,
  PauseCircle,
  Scissors,
} from 'lucide-react';
import { notFound, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getReviewTagCounts } from '@/ai/flows/manage-review-tags';
import { REVIEW_TAG_OPTIONS } from '@/lib/data/review-tags';
import { Skeleton } from '@/components/ui/skeleton';
import StatsChart from './stats-chart';
import { PLANES } from '@/config/plans';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Coupon } from '@/components/coupon-card';


type Event = {
  id: string;
  eventName: string;
  startDate: { toDate: () => Date };
};

const isTs = (v: any): v is { toDate: () => Date } =>
  v && typeof v.toDate === 'function';

export default function ManageBusinessPage() {
  const params = useParams();
  const businessId = params.id as string;
  const [business, setBusiness] = useState<DocumentData | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingExtras, setLoadingExtras] = useState(true);
  const [error, setError] = useState(false);
  const [tagCounts, setTagCounts] = useState<Record<string, number>>({});
  const [loadingTags, setLoadingTags] = useState(true);

  useEffect(() => {
    if (!businessId) return;

    const fetchBusiness = async () => {
      try {
        const docRef = doc(db, 'businesses', businessId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setBusiness({ id: docSnap.id, ...docSnap.data() });
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Error fetching business document:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    const fetchExtras = async () => {
      setLoadingExtras(true);
      try {
        // Fetch events
        const eventsQuery = query(
          collection(db, 'businesses', businessId, 'events'),
          orderBy('startDate', 'desc')
        );
        const eventsSnapshot = await getDocs(eventsQuery);
        const fetchedEvents = eventsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Event[];
        setEvents(fetchedEvents);

        // Fetch coupons
        const couponsQuery = query(
          collection(db, 'businesses', businessId, 'coupons'),
          orderBy('validUntil', 'desc')
        );
        const couponsSnapshot = await getDocs(couponsQuery);
        const fetchedCoupons: Coupon[] = [];
        couponsSnapshot.forEach(doc => {
          const data = doc.data();
          if (isTs(data.validUntil)) {
              fetchedCoupons.push({
                  id: doc.id,
                  businessId: data.businessId ?? '',
                  businessName: data.businessName ?? '',
                  title: data.title ?? '',
                  description: data.description ?? '',
                  discountType: data.discountType ?? 'percentage',
                  discountValue: data.discountValue ?? 0,
                  code: data.code ?? undefined,
                  validUntil: data.validUntil.toDate().toISOString(),
                  isLimited: !!data.isLimited,
                  quantity: typeof data.quantity === 'number' ? data.quantity : undefined,
                  claimed: typeof data.claimed === 'number' ? data.claimed : undefined,
              });
          }
        });
        setCoupons(fetchedCoupons);

      } catch (err) {
        console.error("Error fetching subcollections:", err);
      } finally {
        setLoadingExtras(false);
      }
    }

    const fetchTags = async () => {
        setLoadingTags(true);
        try {
            const counts = await getReviewTagCounts({ businessId });
            setTagCounts(counts);
        } catch(e) {
            console.error(e);
        } finally {
            setLoadingTags(false);
        }
    }

    fetchBusiness();
    fetchExtras();
    fetchTags();
  }, [businessId]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    notFound();
  }
  
  if (!business) {
    return null;
  }

  const plan = PLANES[business.planId as keyof typeof PLANES] || PLANES['gratis'];

  // Datos simulados para las estadísticas
  const simulatedStats = {
    websiteClicks: Math.floor(((business.businessName.length * 13) % 100 + 10) / 2),
  };

  const actionButtons = [
      { 
          label: 'Cambiar de Plan', 
          icon: ArrowUpCircle,
          href: `/planes?businessId=${business.id}`,
          disabled: false,
          tooltip: 'Explora otros planes y mejora tu visibilidad.'
      },
      { 
          label: 'Calendario', 
          icon: CalendarDays,
          href: '#',
          disabled: !plan.features.calendario,
          tooltip: !plan.features.calendario 
            ? 'Gestiona tus citas y eventos. Mejora tu plan para habilitar.'
            : 'Gestiona tu calendario de citas y eventos.'
      },
      { 
          label: 'Publicar Evento', 
          icon: CalendarPlus,
          href: `/dashboard/mis-negocios/${business.id}/eventos/crear`,
          disabled: plan.features.maxEventos === 0,
          tooltip: plan.features.maxEventos === 0 
            ? 'Publica eventos para atraer más clientes. Mejora tu plan para habilitar.'
            : 'Crea un nuevo evento para tu negocio.'
      },
      { 
          label: 'Crear Cupón', 
          icon: Ticket,
          href: `/dashboard/mis-negocios/${business.id}/cupones/crear`,
          disabled: plan.features.maxCupones === 0,
          tooltip: plan.features.maxCupones === 0 
            ? 'Ofrece descuentos especiales. Mejora tu plan para habilitar.'
            : 'Crea un nuevo cupón de descuento.'
      },
      { 
          label: 'Publicar Empleo', 
          icon: Briefcase,
          href: '#',
          disabled: plan.features.maxVacantes === 0,
          tooltip: plan.features.maxVacantes === 0 
            ? 'Busca talento para tu equipo. Mejora tu plan para habilitar.'
            : 'Publica una nueva oferta de empleo.'
      },
  ]

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-4">
                <CardTitle>Panel de Control: {business.businessName}</CardTitle>
                <Badge variant="secondary" className="text-sm">{plan.nombre}</Badge>
              </div>
              <CardDescription>
                Aquí podrás editar la información, cambiar de plan y ver las
                estadísticas de tu negocio.
              </CardDescription>
            </div>
            <div className="flex gap-2">
                <Button asChild variant="outline">
                    <Link href={`/directorio/${business.id}`} target="_blank">
                        <ExternalLink className="mr-2 h-4 w-4"/>
                        Ver Ficha Pública
                    </Link>
                </Button>
                <Button asChild>
                    <Link href={`/dashboard/mis-negocios/${business.id}/editar`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Editar Información
                    </Link>
                </Button>
            </div>
          </div>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
             <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart />
                    <span>Estadísticas</span>
                </CardTitle>
                <CardDescription>
                    Un resumen del rendimiento de tu ficha en el directorio.
                </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center">
                        <div className="p-4 bg-secondary/50 rounded-lg">
                            <p className="text-sm text-muted-foreground">Visitas Totales</p>
                            <p className="text-3xl font-bold">{business.viewCount || 0}</p>
                        </div>
                        <div className="p-4 bg-secondary/50 rounded-lg">
                            <p className="text-sm text-muted-foreground">Clics al Sitio Web</p>
                            <p className="text-3xl font-bold">{simulatedStats.websiteClicks}</p>
                        </div>
                        <div className="p-4 bg-secondary/50 rounded-lg">
                            <p className="text-sm text-muted-foreground">Posición en Búsqueda</p>
                            <p className="text-3xl font-bold">#{(business.businessName.length % 10) + 1}</p>
                        </div>
                    </div>
                    <div className="h-72 w-full">
                        <StatsChart />
                    </div>
                </CardContent>
                <CardFooter>
                <p className="text-xs text-muted-foreground">
                    Nota: Las estadísticas de clics y posición en búsqueda son simuladas. La funcionalidad completa está en desarrollo.
                </p>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <List />
                        <span>Mis Eventos Publicados</span>
                    </CardTitle>
                    <CardDescription>
                        Gestiona los eventos de tu negocio. Puedes tener {plan.features.maxEventos} eventos activos con tu plan actual.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loadingExtras ? (
                        <div className="flex justify-center items-center h-24">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : events.length > 0 ? (
                        <div className="space-y-4">
                            {events.map(event => (
                                <div key={event.id} className="flex items-center justify-between p-3 rounded-md border bg-secondary/50">
                                    <div>
                                        <p className="font-semibold">{event.eventName}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {format(event.startDate.toDate(), "d 'de' MMMM, yyyy", { locale: es })}
                                        </p>
                                    </div>
                                     <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="ghost" size="icon">
                                            <MoreVertical className="h-4 w-4" />
                                            <span className="sr-only">Acciones</span>
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                          <DropdownMenuItem asChild>
                                            <Link href={`/dashboard/mis-negocios/${businessId}/eventos/${event.id}/editar`}>
                                              <Edit className="mr-2 h-4 w-4" />
                                              <span>Editar</span>
                                            </Link>
                                          </DropdownMenuItem>
                                          <DropdownMenuItem>
                                            <PauseCircle className="mr-2 h-4 w-4" />
                                            <span>Suspender</span>
                                          </DropdownMenuItem>
                                          <DropdownMenuSeparator />
                                          <DropdownMenuItem className="text-destructive">
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            <span>Eliminar</span>
                                          </DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground">No tienes eventos publicados.</p>
                            <Button asChild size="sm" className="mt-4" disabled={plan.features.maxEventos === 0}>
                                 <Link href={`/dashboard/mis-negocios/${business.id}/eventos/crear`}>
                                    <CalendarPlus className="mr-2 h-4 w-4" />
                                    Crear mi Primer Evento
                                 </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Ticket />
                        <span>Mis Cupones Publicados</span>
                    </CardTitle>
                    <CardDescription>
                        Gestiona los cupones de tu negocio. Puedes tener {plan.features.maxCupones} cupones activos con tu plan actual.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loadingExtras ? (
                        <div className="flex justify-center items-center h-24">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : coupons.length > 0 ? (
                        <div className="space-y-4">
                            {coupons.map(coupon => (
                                <div key={coupon.id} className="flex items-center justify-between p-3 rounded-md border bg-secondary/50">
                                    <div>
                                        <p className="font-semibold">{coupon.title}</p>
                                        <p className="text-sm text-muted-foreground">
                                            Válido hasta el {format(new Date(coupon.validUntil), "d 'de' MMMM, yyyy", { locale: es })}
                                        </p>
                                    </div>
                                     <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="ghost" size="icon">
                                            <MoreVertical className="h-4 w-4" />
                                            <span className="sr-only">Acciones</span>
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                          <DropdownMenuItem disabled>
                                            <Edit className="mr-2 h-4 w-4" />
                                            <span>Editar</span>
                                          </DropdownMenuItem>
                                          <DropdownMenuItem className="text-destructive" disabled>
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            <span>Eliminar</span>
                                          </DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground">No tienes cupones publicados.</p>
                             <Button asChild size="sm" className="mt-4" disabled={plan.features.maxCupones === 0}>
                                 <Link href={`/dashboard/mis-negocios/${business.id}/cupones/crear`}>
                                    <Ticket className="mr-2 h-4 w-4" />
                                    Crear mi Primer Cupón
                                 </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ThumbsUp />
                    <span>Opiniones de la Comunidad</span>
                </CardTitle>
                <CardDescription>
                    Un resumen de lo que los usuarios opinan sobre tu negocio.
                </CardDescription>
                </CardHeader>
                <CardContent>
                {loadingTags ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-2">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-4 w-24" />
                        </div>
                    ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {REVIEW_TAG_OPTIONS.map(tag => {
                        const count = tagCounts[tag.id] || 0;
                        if (count === 0) return null; // No mostrar si no hay votos
                        return (
                        <div key={tag.id} className="flex items-center gap-2 p-2 rounded-md bg-secondary/50">
                            <span className="text-xl">{tag.icon}</span>
                            <div className="flex flex-col">
                                <span className="font-semibold">{tag.label}</span>
                                <span className="text-sm text-muted-foreground">{count} {count === 1 ? 'voto' : 'votos'}</span>
                            </div>
                        </div>
                        )
                    })}
                    </div>
                )}
                </CardContent>
            </Card>

        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Acciones y Herramientas</CardTitle>
                    <CardDescription>Potencia tu negocio con estas opciones.</CardDescription>
                </CardHeader>
                <CardContent>
                    <TooltipProvider>
                         <div className="grid grid-cols-2 gap-4">
                            {actionButtons.map(action => (
                                <Tooltip key={action.label} delayDuration={100}>
                                    <TooltipTrigger asChild>
                                        <div className="w-full">
                                            <Button
                                                variant="outline"
                                                className="w-full h-24 flex-col gap-2"
                                                disabled={action.disabled}
                                                asChild={!action.disabled}
                                            >
                                                {action.disabled ? (
                                                    <span>
                                                        <action.icon className="h-6 w-6 mb-1" />
                                                        <span className="text-xs">{action.label}</span>
                                                    </span>
                                                ) : (
                                                    <Link href={action.href}>
                                                        <action.icon className="h-6 w-6 mb-1" />
                                                        <span className="text-xs">{action.label}</span>
                                                    </Link>
                                                )}
                                            </Button>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{action.tooltip}</p>
                                    </TooltipContent>
                                </Tooltip>
                            ))}
                        </div>
                    </TooltipProvider>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
