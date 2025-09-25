
'use client';

import { useEffect, useState, useTransition, Suspense } from 'react';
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
  CalendarDays,
  Briefcase,
  Ticket,      
  CalendarPlus, 
  Trash2,
  PauseCircle,
  PlayCircle,
  AlertTriangle,
  BookMarked,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { useAuth, type UserProfile } from '@/contexts/auth-context';


// Helper to convert Timestamps from Firestore
const convertTimestamps = (data: any) => {
  const convertedData: { [key: string]: any } = { ...data };
  for (const key in convertedData) {
    if (convertedData[key] instanceof Timestamp) {
      convertedData[key] = convertedData[key].toDate();
    }
  }
  return convertedData;
};

// Componente principal que asume que ya tiene un usuario válido
function ManageBusinessPage({ user }: { user: UserProfile }) {
  const params = useParams();
  const router = useRouter();
  const businessId = params.id as string;
  const { toast } = useToast();
  
  const [business, setBusiness] = useState<DocumentData | null>(null);
  const [jobs, setJobs] = useState<DocumentData[]>([]);
  const [coupons, setCoupons] = useState<DocumentData[]>([]);
  const [events, setEvents] = useState<DocumentData[]>([]);
  const [bookings, setBookings] = useState<DocumentData[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<null | 'not-found' | 'forbidden' | 'unknown'>(null);
  const [tagCounts, setTagCounts] = useState<Record<string, number>>({});
  const [loadingTags, setLoadingTags] = useState(true);
  const [isPending, startTransition] = useTransition();

   useEffect(() => {
    // Si aún no hay businessId o usuario, espera
    if (!businessId || !user) return;

    const fetchAllData = async () => {
      setLoading(true);
      setError(null);

      try {
        const businessRef = doc(db, 'businesses', businessId);
        const businessSnap = await getDoc(businessRef);

        if (!businessSnap.exists()) {
          setBusiness(null);
          setError('not-found');
          setLoading(false);
          return;
        }

        const data = businessSnap.data();

        // --- Chequeo de propiedad robusto ---
        const uid = String(user.uid || '').trim();
        const isAdmin = (user.roles || []).includes('admin');

        const ownerUids: string[] = [];
        const pushUid = (v: any) => {
          if (!v) return;
          if (typeof v === 'string') ownerUids.push(v.trim());
          else if (typeof v?.id === 'string') ownerUids.push(v.id); // por si guardaste un DocumentReference
        };

        pushUid(data.ownerId);
        pushUid(data.createdBy);
        if (Array.isArray(data.owners)) ownerUids.push(...data.owners.map((x: any) => String(x).trim()));

        const canManage = isAdmin || ownerUids.includes(uid);
        
        if (!canManage) {
          if (process.env.NODE_ENV !== 'production') {
            console.debug('[AccessCheck]', { ownerId: data.ownerId, createdBy: data.createdBy, uid, owners: data.owners });
          }
          setBusiness(null);
          setError('forbidden');
          setLoading(false);
          return;
        }

        setBusiness({ id: businessSnap.id, ...data });

        // --- Subcolecciones ---
        const jobsQuery = query(collection(db, 'businesses', businessId, 'jobs'), orderBy('createdAt', 'desc'));
        const couponsQuery = query(collection(db, 'businesses', businessId, 'coupons'), orderBy('createdAt', 'desc'));
        const eventsQuery = query(collection(db, 'businesses', businessId, 'events'), orderBy('createdAt', 'desc'));
        const bookingsQuery = query(collection(db, 'businesses', businessId, 'bookings'), orderBy('bookingDate', 'desc'));

        const [jobsSnapshot, couponsSnapshot, eventsSnapshot, bookingsSnapshot] = await Promise.all([
          getDocs(jobsQuery),
          getDocs(couponsQuery),
          getDocs(eventsQuery),
          getDocs(bookingsQuery),
        ]);

        setJobs(jobsSnapshot.docs.map(d => ({ id: d.id, ...convertTimestamps(d.data()) })));
        setCoupons(couponsSnapshot.docs.map(d => ({ id: d.id, ...convertTimestamps(d.data()) })));
        setEvents(eventsSnapshot.docs.map(d => ({ id: d.id, ...convertTimestamps(d.data()) })));
        setBookings(bookingsSnapshot.docs.map(d => ({ id: d.id, ...convertTimestamps(d.data()) })));

      } catch (err: any) {
        console.error('Error fetching business data:', err);
        setBusiness(null);
        setError(err?.code === 'permission-denied' ? 'forbidden' : 'unknown');
      } finally {
        setLoading(false);
      }
    };

    const fetchTags = async () => {
      if (!businessId) return;
      setLoadingTags(true);
      try {
        const counts = await getReviewTagCounts({ businessId });
        setTagCounts(counts);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingTags(false);
      }
    };

    fetchAllData();
    fetchTags();
  }, [businessId, user]); // Dependemos explícitamente del user

  const handleUpdateStatus = (collectionName: string, itemId: string, newStatus: string) => {
    startTransition(async () => {
        try {
            const itemRef = doc(db, `businesses/${businessId}/${collectionName}`, itemId);
            await updateDoc(itemRef, { status: newStatus });

            const updater = (setter: React.Dispatch<React.SetStateAction<any[]>>) => {
                setter(prevItems => prevItems.map(item => item.id === itemId ? { ...item, status: newStatus } : item));
            };

            if (collectionName === 'jobs') updater(setJobs);
            if (collectionName === 'coupons') updater(setCoupons);
            if (collectionName === 'events') updater(setEvents);
            if (collectionName === 'bookings') updater(setBookings);

            toast({ title: '¡Éxito!', description: `El estado ha sido actualizado a "${newStatus}".` });
        } catch (error) {
            console.error('Error updating status:', error);
            toast({ title: 'Error', description: 'No se pudo actualizar el estado.', variant: 'destructive' });
        }
    });
  };

  const handleDeleteItem = (collectionName: string, itemId: string) => {
    startTransition(async () => {
        try {
            const itemRef = doc(db, `businesses/${businessId}/${collectionName}`, itemId);
            await deleteDoc(itemRef);

            const updater = (setter: React.Dispatch<React.SetStateAction<any[]>>) => {
                setter(prevItems => prevItems.filter(item => item.id !== itemId));
            };

            if (collectionName === 'jobs') updater(setJobs);
            if (collectionName === 'coupons') updater(setCoupons);
            if (collectionName === 'events') updater(setEvents);
            if (collectionName === 'bookings') updater(setBookings);

            toast({ title: '¡Eliminado!', description: 'La publicación ha sido eliminada correctamente.' });
        } catch (error) {
            console.error('Error deleting item:', error);
            toast({ title: 'Error', description: 'No se pudo eliminar la publicación.', variant: 'destructive' });
        }
    });
  };

  if (loading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  if (error || !business) {
      const errorMessages = {
      'not-found': {
        title: 'No encontramos este negocio',
        description: 'Revisa que la URL sea correcta o que el negocio no haya sido eliminado.',
        buttonText: 'Volver a Mis Negocios',
        buttonAction: () => router.push('/dashboard/mis-negocios'),
      },
      'forbidden': {
        title: 'Sin permisos para ver este negocio',
        description: 'Inicia sesión con la cuenta propietaria o solicita acceso.',
        buttonText: 'Ir al Dashboard',
        buttonAction: () => router.push('/dashboard'),
      },
      'unknown': {
        title: 'Ocurrió un problema',
        description: 'No pudimos cargar la información. Intenta de nuevo.',
        buttonText: 'Reintentar',
        buttonAction: () => window.location.reload(),
      },
    };
    const errorInfo = errorMessages[error || 'unknown'];
    return (
       <Card className="max-w-xl mx-auto mt-12">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><AlertTriangle className="text-destructive h-6 w-6"/> {errorInfo.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{errorInfo.description}</p>
        </CardContent>
        <CardFooter>
          <Button onClick={errorInfo.buttonAction}>{errorInfo.buttonText}</Button>
        </CardFooter>
      </Card>
    )
  }

  const plan = PLANES[business.planId as keyof typeof PLANES] || PLANES['gratis'];
  const simulatedStats = { websiteClicks: Math.floor(((business.businessName.length * 13) % 100 + 10) / 2) };

  const actionButtons = [
      { label: 'Cambiar de Plan', icon: ArrowUpCircle, href: `/planes?businessId=${business.id}`, disabled: false, tooltip: 'Explora otros planes y mejora tu visibilidad.' },
      { label: 'Calendario', icon: CalendarDays, href: `/dashboard/mis-negocios/${business.id}/calendario`, disabled: !plan.features.calendario, tooltip: !plan.features.calendario ? 'Gestiona tus citas. Mejora tu plan para habilitar.' : 'Gestiona tu calendario de citas.' },
      { label: 'Publicar Empleo', icon: Briefcase, href: `/dashboard/mis-negocios/${business.id}/empleos/crear`, disabled: plan.features.maxVacantes === 0, tooltip: plan.features.maxVacantes === 0 ? 'Busca talento. Mejora tu plan para habilitar.' : 'Publica una nueva oferta de empleo.' },
      { label: 'Crear Cupón', icon: Ticket, href: `/dashboard/mis-negocios/${business.id}/cupones/crear`, disabled: plan.features.maxCupones === 0, tooltip: plan.features.maxCupones === 0 ? 'Ofrece descuentos. Mejora tu plan para habilitar.' : 'Crea un nuevo cupón de descuento.' },
      { label: 'Crear Evento', icon: CalendarPlus, href: `/dashboard/mis-negocios/${business.id}/eventos/crear`, disabled: plan.features.maxEventos === 0, tooltip: plan.features.maxEventos === 0 ? 'Promociona eventos. Mejora tu plan para habilitar.' : 'Crea un nuevo evento o promoción.' },
  ];
  
  const calendarType = business.calendarSettings?.type;
  const calendarTabName = calendarType === 'appointments' ? 'Citas' : calendarType === 'reservations' ? 'Reservas' : 'Calendario';

  const managementTabs = [
      { name: calendarTabName, count: bookings.length, content: <ManagementList items={bookings} type={calendarType === 'appointments' ? 'cita' : 'reserva'} collectionName="bookings" onUpdateStatus={handleUpdateStatus} onDelete={handleDeleteItem} isPending={isPending} /> },
      { name: 'Empleos', count: jobs.length, content: <ManagementList items={jobs} type="empleo" collectionName="jobs" onUpdateStatus={handleUpdateStatus} onDelete={handleDeleteItem} isPending={isPending} /> },
      { name: 'Cupones', count: coupons.length, content: <ManagementList items={coupons} type="cupon" collectionName="coupons" onUpdateStatus={handleUpdateStatus} onDelete={handleDeleteItem} isPending={isPending} /> },
      { name: 'Eventos', count: events.length, content: <ManagementList items={events} type="evento" collectionName="events" onUpdateStatus={handleUpdateStatus} onDelete={handleDeleteItem} isPending={isPending} /> },
  ].filter(tab => plan.features.calendario || tab.name !== calendarTabName);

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
                <CardHeader><CardTitle>Publicaciones y Solicitudes</CardTitle></CardHeader>
                <CardContent>
                    <Tabs defaultValue={managementTabs[0]?.name}>
                        <TabsList>
                            {managementTabs.map(tab => (
                                <TabsTrigger key={tab.name} value={tab.name}>{tab.name} <Badge className="ml-2">{tab.count}</Badge></TabsTrigger>
                            ))}
                        </TabsList>
                        {managementTabs.map(tab => (
                             <TabsContent key={tab.name} value={tab.name} className="mt-4">
                                {tab.content}
                            </TabsContent>
                        ))}
                    </Tabs>
                </CardContent>
            </Card>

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
                    {Object.entries(tagCounts).length > 0 ? REVIEW_TAG_OPTIONS.map(tag => {
                        const count = tagCounts[tag.id] || 0;
                        if (count === 0) return null;
                        return (
                        <div key={tag.id} className="flex items-center gap-2 p-2 rounded-md bg-secondary/50">
                            <span className="text-xl">{tag.icon}</span>
                            <div className="flex flex-col"><span className="font-semibold">{tag.label}</span><span className="text-sm text-muted-foreground">{count} {count === 1 ? 'voto' : 'votos'}</span></div>
                        </div>
                        )
                    }) : <p className="col-span-full text-muted-foreground text-center py-4">Aún no hay opiniones de la comunidad.</p>}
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

// Component to render the list of items for management
type ManagementListProps = {
  items: DocumentData[];
  type: 'empleo' | 'cupon' | 'evento' | 'cita' | 'reserva';
  collectionName: string;
  onUpdateStatus: (collectionName: string, itemId: string, newStatus: string) => void;
  onDelete: (collectionName: string, itemId: string) => void;
  isPending: boolean;
};

function ManagementList({ items, type, collectionName, onUpdateStatus, onDelete, isPending }: ManagementListProps) {
    const params = useParams();
    const businessId = params.id as string;

    if (items.length === 0) {
        return <p className="text-muted-foreground text-center py-4">No hay {type === 'cita' || type === 'reserva' ? 'solicitudes' : 'publicaciones'} por el momento.</p>;
    }

    const statusLabels: { [key: string]: string } = {
        active: 'Activo',
        draft: 'Borrador',
        paused: 'Pausado',
        expired: 'Expirado',
        cancelled: 'Cancelado',
        closed: 'Cerrado',
        pending: 'Pendiente',
        confirmed: 'Confirmada',
        completed: 'Completada',
    };
    
    const statusColors: { [key: string]: string } = {
        active: 'bg-green-500',
        draft: 'bg-yellow-500',
        paused: 'bg-gray-500',
        expired: 'bg-gray-500',
        cancelled: 'bg-red-500',
        closed: 'bg-red-500',
        pending: 'bg-yellow-500',
        confirmed: 'bg-blue-500',
        completed: 'bg-green-500',
    };

    const getEditUrl = (itemId: string) => {
        if (collectionName === 'jobs') {
            return `/dashboard/mis-negocios/${businessId}/empleos/crear?jobId=${itemId}`;
        }
        // TODO: Add edit urls for coupons and events
        return '#';
    }
    
    const getItemTitle = (item: DocumentData) => {
        if (type === 'cita') {
            return `Cita para: ${item.clientName || 'Cliente sin nombre'}`;
        }
        if (type === 'reserva') {
            return `Reserva de: ${item.clientName || 'Cliente sin nombre'}`;
        }
        return item.title || `${type} sin título`;
    }
    
    const getItemDate = (item: DocumentData) => {
        if (type === 'cita' || type === 'reserva') {
             return item.bookingDate ? `Fecha: ${format(item.bookingDate, "d MMM yyyy 'a las' HH:mm", { locale: es })}` : 'Fecha no disponible';
        }
        const created = item.createdAt ? `Creado: ${format(item.createdAt, "d MMM yyyy", { locale: es })}` : 'N/A';
        const expires = item.expiresAt ? `Expira: ${format(item.expiresAt, "d MMM yyyy", { locale: es })}` : '';
        return [created, expires].filter(Boolean).join(' • ');
    }


    return (
        <div className="space-y-3">
            {items.map(item => (
                <Card key={item.id} className="p-4">
                    <div className="flex justify-between items-start gap-4">
                        <div className="flex-grow">
                            <h4 className="font-semibold">{getItemTitle(item)}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
                                <span className={`h-2 w-2 rounded-full ${statusColors[item.status] || 'bg-gray-400'}`}></span>
                                <span className="capitalize">{statusLabels[item.status] || item.status}</span>
                                <span>&bull;</span>
                                <span>{getItemDate(item)}</span>
                            </div>
                            {(type === 'cita' || type === 'reserva') && <p className="text-sm text-muted-foreground">Tel: {item.clientPhone}</p>}
                        </div>
                        <div className="flex flex-col sm:flex-row gap-1 sm:gap-2 flex-shrink-0">
                            {(type === 'cita' || type === 'reserva') && item.status === 'pending' && (
                                <div className="flex gap-1">
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => onUpdateStatus(collectionName, item.id, 'confirmed')} disabled={isPending}>
                                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Confirmar Solicitud</p></TooltipContent>
                                        </Tooltip>
                                         <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => onUpdateStatus(collectionName, item.id, 'cancelled')} disabled={isPending}>
                                                    <XCircle className="h-5 w-5 text-red-600" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Cancelar Solicitud</p></TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>
                            )}

                             <TooltipProvider>
                                {type !== 'cita' && type !== 'reserva' && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="ghost" size="icon" asChild>
                                            <Link href={getEditUrl(item.id)}>
                                                <Edit className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent><p>Editar</p></TooltipContent>
                                </Tooltip>
                                )}
                                
                                {item.status === 'active' && type !== 'cita' && type !== 'reserva' ? (
                                    <Tooltip>
                                        <TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={() => onUpdateStatus(collectionName, item.id, 'paused')} disabled={isPending}><PauseCircle className="h-4 w-4" /></Button></TooltipTrigger>
                                        <TooltipContent><p>Pausar</p></TooltipContent>
                                    </Tooltip>
                                ) : type !== 'cita' && type !== 'reserva' && (
                                    <Tooltip>
                                        <TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={() => onUpdateStatus(collectionName, item.id, 'active')} disabled={isPending}><PlayCircle className="h-4 w-4" /></Button></TooltipTrigger>
                                        <TooltipContent><p>Reanudar</p></TooltipContent>
                                    </Tooltip>
                                )}

                                <AlertDialog>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                             <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" disabled={isPending}><Trash2 className="h-4 w-4" /></Button>
                                             </AlertDialogTrigger>
                                        </TooltipTrigger>
                                        <TooltipContent><p>Eliminar</p></TooltipContent>
                                    </Tooltip>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle/> ¿Estás seguro de que quieres eliminar esta {type === 'cita' || type === 'reserva' ? 'solicitud' : 'publicación'}?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Esta acción es permanente y no se puede deshacer. La {type === 'cita' || type === 'reserva' ? 'solicitud' : 'publicación'} de "{getItemTitle(item)}" será eliminada para siempre.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => onDelete(collectionName, item.id)} disabled={isPending}>
                                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                            Sí, eliminar
                                        </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </TooltipProvider>
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    );
}


// Wrapper para asegurar que el usuario esté cargado antes de renderizar la página
function AuthWrapper() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/acceso');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return <ManageBusinessPage user={user} />;
}


export default function Page() {
    return (
        <Suspense fallback={
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        }>
            <AuthWrapper />
        </Suspense>
    );
}
