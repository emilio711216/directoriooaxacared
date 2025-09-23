
'use client';

import { useEffect, useState, useTransition } from 'react';
import { doc, getDoc, collection, query, orderBy, getDocs, DocumentData, Timestamp, updateDoc, deleteDoc } from 'firebase/firestore';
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
  PlayCircle,
} from 'lucide-react';
import { notFound, useParams, useRouter } from 'next/navigation';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Status = 'active' | 'suspended' | 'draft';

type Event = {
  id: string;
  eventName: string;
  startDate: { toDate: () => Date };
  status: Status;
};

type Coupon = {
  id: string;
  title: string;
  validUntil: { toDate: () => Date };
  status: Status;
};

const statusLabels: Record<Status, string> = {
  active: 'Activo',
  suspended: 'Suspendido',
  draft: 'Borrador',
};

const statusColors: Record<Status, string> = {
  active: 'bg-green-500',
  suspended: 'bg-yellow-500',
  draft: 'bg-gray-500',
};

async function toggleEventStatusAction(
  businessId: string,
  eventId: string,
  currentStatus: Status
): Promise<{ success: boolean; newStatus?: Status; error?: string }> {
  'use server';
  if (currentStatus === 'draft') {
    return { success: false, error: 'No se puede cambiar el estado de un borrador.' };
  }
  const newStatus: Status = currentStatus === 'active' ? 'suspended' : 'active';
  try {
    const eventRef = doc(db, `businesses/${businessId}/events/${eventId}`);
    await updateDoc(eventRef, {
      status: newStatus,
    });
    return { success: true, newStatus };
  } catch (error: any) {
    console.error('Error toggling event status:', error);
    return { success: false, error: error.message };
  }
}

async function deleteEventAction(
  businessId: string,
  eventId: string
): Promise<{ success: boolean; error?: string }> {
  'use server';
  try {
    const eventRef = doc(db, `businesses/${businessId}/events/${eventId}`);
    await deleteDoc(eventRef);
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting event:', error);
    return { success: false, error: error.message };
  }
}

async function toggleCouponStatusAction(
  businessId: string,
  couponId: string,
  currentStatus: Status
): Promise<{ success: boolean; newStatus?: Status; error?: string }> {
  'use server';
  if (currentStatus === 'draft') {
    return { success: false, error: 'No se puede cambiar el estado de un borrador.' };
  }
  const newStatus: Status = currentStatus === 'active' ? 'suspended' : 'active';
  try {
    const couponRef = doc(db, `businesses/${businessId}/coupons/${couponId}`);
    await updateDoc(couponRef, {
      status: newStatus,
    });
    return { success: true, newStatus };
  } catch (error: any) {
    console.error('Error toggling coupon status:', error);
    return { success: false, error: error.message };
  }
}

async function deleteCouponAction(
  businessId: string,
  couponId: string
): Promise<{ success: boolean; error?: string }> {
  'use server';
  try {
    const couponRef = doc(db, `businesses/${businessId}/coupons/${couponId}`);
    await deleteDoc(couponRef);
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting coupon:', error);
    return { success: false, error: error.message };
  }
}

export default function ManageBusinessPage() {
  const params = useParams();
  const router = useRouter();
  const businessId = params.id as string;
  const [business, setBusiness] = useState<DocumentData | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingExtras, setLoadingExtras] = useState(true);
  const [error, setError] = useState(false);
  const [tagCounts, setTagCounts] = useState<Record<string, number>>({});
  const [loadingTags, setLoadingTags] = useState(true);
  const [isTransitioning, startTransition] = useTransition();
  const [pendingActionId, setPendingActionId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchExtras = async () => {
      setLoadingExtras(true);
      try {
        const eventsQuery = query(collection(db, 'businesses', businessId, 'events'), orderBy('startDate', 'desc'));
        const eventsSnapshot = await getDocs(eventsQuery);
        const fetchedEvents = eventsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Event[];
        setEvents(fetchedEvents);

        const couponsQuery = query(collection(db, 'businesses', businessId, 'coupons'), orderBy('validUntil', 'desc'));
        const couponsSnapshot = await getDocs(couponsQuery);
        const fetchedCoupons = couponsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Coupon[];
        setCoupons(fetchedCoupons);

      } catch (err) {
        console.error("Error fetching subcollections:", err);
      } finally {
        setLoadingExtras(false);
      }
    }

  useEffect(() => {
    if (!businessId) return;

    const fetchBusiness = async () => {
      try {
        const docRef = doc(db, 'businesses', businessId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) setBusiness({ id: docSnap.id, ...docSnap.data() });
        else setError(true);
      } catch (err) {
        console.error("Error fetching business document:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    
    const fetchTags = async () => {
        setLoadingTags(true);
        try {
            const counts = await getReviewTagCounts({ businessId });
            setTagCounts(counts);
        } catch(e) { console.error(e); } finally { setLoadingTags(false); }
    }

    fetchBusiness();
    fetchExtras();
    fetchTags();
  }, [businessId]);

  const handleToggleEventStatus = (eventId: string, currentStatus: Status) => {
    startTransition(async () => {
        setPendingActionId(`toggle-event-${eventId}`);
        const result = await toggleEventStatusAction(businessId, eventId, currentStatus);
        if (result.success && result.newStatus) {
            setEvents(prev => prev.map(e => e.id === eventId ? { ...e, status: result.newStatus! } : e));
            toast({ title: 'Estado del evento actualizado' });
        } else {
            toast({ title: 'Error', description: result.error || 'No se pudo cambiar el estado.', variant: 'destructive' });
        }
        setPendingActionId(null);
    });
  };

  const handleDeleteEvent = (eventId: string) => {
    startTransition(async () => {
        setPendingActionId(`delete-event-${eventId}`);
        const result = await deleteEventAction(businessId, eventId);
        if(result.success) {
            setEvents(prev => prev.filter(e => e.id !== eventId));
            toast({ title: 'Evento eliminado' });
        } else {
            toast({ title: 'Error', description: result.error || 'No se pudo eliminar el evento.', variant: 'destructive' });
        }
        setPendingActionId(null);
    });
  };
  
  const handleToggleCouponStatus = (couponId: string, currentStatus: Status) => {
    startTransition(async () => {
        setPendingActionId(`toggle-coupon-${couponId}`);
        const result = await toggleCouponStatusAction(businessId, couponId, currentStatus);
        if (result.success && result.newStatus) {
            setCoupons(prev => prev.map(c => c.id === couponId ? { ...c, status: result.newStatus! } : c));
            toast({ title: 'Estado del cupón actualizado' });
        } else {
             toast({ title: 'Error', description: result.error || 'No se pudo cambiar el estado.', variant: 'destructive' });
        }
         setPendingActionId(null);
    });
  };

  const handleDeleteCoupon = (couponId: string) => {
    startTransition(async () => {
        setPendingActionId(`delete-coupon-${couponId}`);
         const result = await deleteCouponAction(businessId, couponId);
         if(result.success) {
            setCoupons(prev => prev.filter(c => c.id !== couponId));
            toast({ title: 'Cupón eliminado' });
         } else {
            toast({ title: 'Error', description: result.error || 'No se pudo eliminar el cupón.', variant: 'destructive' });
         }
         setPendingActionId(null);
    });
  };


  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  if (error) notFound();
  if (!business) return null;

  const plan = PLANES[business.planId as keyof typeof PLANES] || PLANES['gratis'];
  const simulatedStats = { websiteClicks: Math.floor(((business.businessName.length * 13) % 100 + 10) / 2) };

  const actionButtons = [
      { label: 'Cambiar de Plan', icon: ArrowUpCircle, href: `/planes?businessId=${business.id}`, disabled: false, tooltip: 'Explora otros planes y mejora tu visibilidad.' },
      { label: 'Calendario', icon: CalendarDays, href: '#', disabled: !plan.features.calendario, tooltip: !plan.features.calendario ? 'Gestiona tus citas. Mejora tu plan para habilitar.' : 'Gestiona tu calendario de citas.' },
      { label: 'Publicar Evento', icon: CalendarPlus, href: `/dashboard/mis-negocios/${business.id}/eventos/crear`, disabled: plan.features.maxEventos === 0, tooltip: plan.features.maxEventos === 0 ? 'Publica eventos. Mejora tu plan para habilitar.' : 'Crea un nuevo evento.' },
      { label: 'Crear Cupón', icon: Ticket, href: `/dashboard/mis-negocios/${business.id}/cupones/crear`, disabled: plan.features.maxCupones === 0, tooltip: plan.features.maxCupones === 0 ? 'Ofrece descuentos. Mejora tu plan para habilitar.' : 'Crea un nuevo cupón.' },
      { label: 'Publicar Empleo', icon: Briefcase, href: '#', disabled: plan.features.maxVacantes === 0, tooltip: plan.features.maxVacantes === 0 ? 'Busca talento. Mejora tu plan para habilitar.' : 'Publica una nueva oferta de empleo.' },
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
              <CardDescription>Edita tu información, cambia de plan y revisa estadísticas.</CardDescription>
            </div>
            <div className="flex gap-2">
                <Button asChild variant="outline"><Link href={`/directorio/${business.id}`} target="_blank"><ExternalLink className="mr-2 h-4 w-4"/>Ver Ficha</Link></Button>
                <Button asChild><Link href={`/dashboard/mis-negocios/${business.id}/editar`}><Edit className="mr-2 h-4 w-4" />Editar</Link></Button>
            </div>
          </div>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
             <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2"><BarChart /><span>Estadísticas</span></CardTitle>
                <CardDescription>Resumen del rendimiento de tu ficha.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center">
                        <div className="p-4 bg-secondary/50 rounded-lg"><p className="text-sm text-muted-foreground">Visitas Totales</p><p className="text-3xl font-bold">{business.viewCount || 0}</p></div>
                        <div className="p-4 bg-secondary/50 rounded-lg"><p className="text-sm text-muted-foreground">Clics al Sitio Web</p><p className="text-3xl font-bold">{simulatedStats.websiteClicks}</p></div>
                        <div className="p-4 bg-secondary/50 rounded-lg"><p className="text-sm text-muted-foreground">Posición en Búsqueda</p><p className="text-3xl font-bold">#{(business.businessName.length % 10) + 1}</p></div>
                    </div>
                    <div className="h-72 w-full"><StatsChart /></div>
                </CardContent>
                <CardFooter><p className="text-xs text-muted-foreground">Nota: Algunas estadísticas son simuladas.</p></CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><List /><span>Mis Eventos Publicados</span></CardTitle>
                    <CardDescription>Gestiona tus eventos. Plan actual: {plan.features.maxEventos} eventos activos.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loadingExtras ? <div className="flex justify-center items-center h-24"><Loader2 className="h-6 w-6 animate-spin" /></div>
                     : events.length > 0 ? (
                        <div className="space-y-4">
                            {events.map(event => {
                                const status = event.status || 'active';
                                const isSuspended = status === 'suspended';
                                const isLoadingAction = isTransitioning && pendingActionId?.includes(event.id);
                                return (
                                <div key={event.id} className="flex items-center justify-between p-3 rounded-md border bg-secondary/50">
                                    <div>
                                        <p className="font-semibold">{event.eventName}</p>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                           <span className={cn("h-2 w-2 rounded-full", statusColors[status])} />
                                           <span>{statusLabels[status]}</span><span className="mx-1">•</span>
                                           <span>{format(event.startDate.toDate(), "d 'de' MMMM, yyyy", { locale: es })}</span>
                                        </div>
                                    </div>
                                     <DropdownMenu>
                                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" disabled={isLoadingAction}>{isLoadingAction ? <Loader2 className="h-4 w-4 animate-spin"/> : <MoreVertical className="h-4 w-4" />}<span className="sr-only">Acciones</span></Button></DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                          <DropdownMenuItem asChild><Link href={`/dashboard/mis-negocios/${businessId}/eventos/${event.id}/editar`}><Edit className="mr-2 h-4 w-4" /><span>Editar</span></Link></DropdownMenuItem>
                                          <DropdownMenuItem onClick={() => handleToggleEventStatus(event.id, status)}>
                                             {isSuspended ? <><PlayCircle className="mr-2 h-4 w-4" /><span>Republicar</span></> : <><PauseCircle className="mr-2 h-4 w-4" /><span>Suspender</span></>
                                             }
                                          </DropdownMenuItem>
                                          {isSuspended && (
                                            <>
                                              <DropdownMenuSeparator />
                                              <AlertDialog>
                                                  <AlertDialogTrigger asChild>
                                                      <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive-foreground" onSelect={(e) => e.preventDefault()}>
                                                          <Trash2 className="mr-2 h-4 w-4" />
                                                          <span>Eliminar</span>
                                                      </DropdownMenuItem>
                                                  </AlertDialogTrigger>
                                                  <AlertDialogContent>
                                                      <AlertDialogHeader>
                                                          <AlertDialogTitle>¿Eliminar este evento?</AlertDialogTitle>
                                                          <AlertDialogDescription>Esta acción no se puede deshacer. Se eliminará permanentemente el evento "{event.eventName}".</AlertDialogDescription>
                                                      </AlertDialogHeader>
                                                      <AlertDialogFooter>
                                                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                          <AlertDialogAction onClick={() => handleDeleteEvent(event.id)}>Sí, eliminar</AlertDialogAction>
                                                      </AlertDialogFooter>
                                                  </AlertDialogContent>
                                              </AlertDialog>
                                            </>
                                          )}
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                </div>
                                )}
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground">No tienes eventos publicados.</p>
                            <Button asChild size="sm" className="mt-4" disabled={plan.features.maxEventos === 0}><Link href={`/dashboard/mis-negocios/${business.id}/eventos/crear`}><CalendarPlus className="mr-2 h-4 w-4" />Crear mi Primer Evento</Link></Button>
                        </div>
                    )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Ticket /><span>Mis Cupones Publicados</span></CardTitle>
                    <CardDescription>Gestiona tus cupones. Plan actual: {plan.features.maxCupones} cupones activos.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loadingExtras ? <div className="flex justify-center items-center h-24"><Loader2 className="h-6 w-6 animate-spin" /></div>
                    : coupons.length > 0 ? (
                        <div className="space-y-4">
                            {coupons.map(coupon => {
                                const status = coupon.status || 'active';
                                const isSuspended = status === 'suspended';
                                const isLoadingAction = isTransitioning && pendingActionId?.includes(coupon.id);
                                return (
                                <div key={coupon.id} className="flex items-center justify-between p-3 rounded-md border bg-secondary/50">
                                    <div>
                                        <p className="font-semibold">{coupon.title}</p>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                           <span className={cn("h-2 w-2 rounded-full", statusColors[status])} />
                                           <span>{statusLabels[status]}</span><span className="mx-1">•</span>
                                           <span>Válido hasta el {format(coupon.validUntil.toDate(), "d 'de' MMMM, yyyy", { locale: es })}</span>
                                        </div>
                                    </div>
                                     <DropdownMenu>
                                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" disabled={isLoadingAction}>{isLoadingAction ? <Loader2 className="h-4 w-4 animate-spin"/> : <MoreVertical className="h-4 w-4" />}<span className="sr-only">Acciones</span></Button></DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                          <DropdownMenuItem asChild><Link href={`/dashboard/mis-negocios/${businessId}/cupones/${coupon.id}/editar`}><Edit className="mr-2 h-4 w-4" /><span>Editar</span></Link></DropdownMenuItem>
                                          <DropdownMenuItem onClick={() => handleToggleCouponStatus(coupon.id, status)}>
                                            {isSuspended ? <><PlayCircle className="mr-2 h-4 w-4" /><span>Republicar</span></> : <><PauseCircle className="mr-2 h-4 w-4" /><span>Suspender</span></>
                                            }
                                          </DropdownMenuItem>
                                          {isSuspended && (
                                            <>
                                              <DropdownMenuSeparator />
                                               <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive-foreground" onSelect={(e) => e.preventDefault()}>
                                                          <Trash2 className="mr-2 h-4 w-4" />
                                                          <span>Eliminar</span>
                                                        </DropdownMenuItem>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>¿Eliminar este cupón?</AlertDialogTitle>
                                                            <AlertDialogDescription>Esta acción no se puede deshacer. Se eliminará permanentemente el cupón "{coupon.title}".</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDeleteCoupon(coupon.id)}>Sí, eliminar</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </>
                                          )}
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                </div>
                            )})}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground">No tienes cupones publicados.</p>
                             <Button asChild size="sm" className="mt-4" disabled={plan.features.maxCupones === 0}><Link href={`/dashboard/mis-negocios/${business.id}/cupones/crear`}><Ticket className="mr-2 h-4 w-4" />Crear mi Primer Cupón</Link></Button>
                        </div>
                    )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2"><ThumbsUp /><span>Opiniones de la Comunidad</span></CardTitle>
                <CardDescription>Resumen de lo que los usuarios opinan de tu negocio.</CardDescription>
                </CardHeader>
                <CardContent>
                {loadingTags ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-2"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-4 w-24" /></div>
                    ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {REVIEW_TAG_OPTIONS.map(tag => {
                        const count = tagCounts[tag.id] || 0;
                        if (count === 0) return null;
                        return (
                        <div key={tag.id} className="flex items-center gap-2 p-2 rounded-md bg-secondary/50">
                            <span className="text-xl">{tag.icon}</span>
                            <div className="flex flex-col"><span className="font-semibold">{tag.label}</span><span className="text-sm text-muted-foreground">{count} {count === 1 ? 'voto' : 'votos'}</span></div>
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
                <CardHeader><CardTitle>Acciones y Herramientas</CardTitle><CardDescription>Potencia tu negocio.</CardDescription></CardHeader>
                <CardContent>
                    <TooltipProvider>
                         <div className="grid grid-cols-2 gap-4">
                            {actionButtons.map(action => (
                                <Tooltip key={action.label} delayDuration={100}>
                                    <TooltipTrigger asChild>
                                        <div className="w-full">
                                            <Button variant="outline" className="w-full h-24 flex-col gap-2" disabled={action.disabled} asChild={!action.disabled}>
                                                {action.disabled ? <span><action.icon className="h-6 w-6 mb-1" /><span className="text-xs">{action.label}</span></span>
                                                 : <Link href={action.href}><action.icon className="h-6 w-6 mb-1" /><span className="text-xs">{action.label}</span></Link>}
                                            </Button>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent><p>{action.tooltip}</p></TooltipContent>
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
