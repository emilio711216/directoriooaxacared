
'use client';

import { useEffect, useState }from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, getDocs, query, orderBy, where, onSnapshot, DocumentData } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, PlusCircle, Edit, ShoppingCart, Calendar, Briefcase, BarChart2, ShieldAlert, Star, ThumbsUp, DollarSign, MessageCircle, Settings, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { Business } from '@/types/business';
import { Coupon } from '@/types/coupon';
import { Event } from '@/types/event';
import { Job } from '@/types/job';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import StatsChart from './stats-chart';
import { REVIEW_TAG_OPTIONS } from '@/lib/data/review-tags';
import { Badge } from '@/components/ui/badge';

const WHATSAPP_CONTACT_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_CONTACT_NUMBER || '5219711903366';

// Helper to get status message
const getStatusInfo = (business: Business) => {
  switch (business.status) {
    case 'pending_review':
      return {
        variant: 'default' as const,
        content: (
            <>
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                <AlertTitle>Pendiente de Revisión</AlertTitle>
                <AlertDescription>
                    Tu negocio está siendo revisado por nuestro equipo. Te notificaremos cuando esté activo.
                </AlertDescription>
            </>
        )
      };
    case 'pending_payment':
      const folio = business.paymentFolio || 'N/A';
      const whatsappMessage = encodeURIComponent(`Hola Oaxaca Red, quiero reportar el pago para mi negocio "${business.name}" con el folio ${folio}. Adjunto mi comprobante.`);
      const whatsappLink = `https://wa.me/${WHATSAPP_CONTACT_NUMBER}?text=${whatsappMessage}`;
      
      return {
        variant: 'default' as const,
        content: (
            <>
                <DollarSign className="h-4 w-4 text-blue-500" />
                <AlertTitle>Pago Pendiente</AlertTitle>
                <AlertDescription className="space-y-3">
                    <p>Tu negocio ha sido aprobado. Para activarlo, realiza el pago y repórtalo usando tu folio de referencia: <strong className="font-mono text-base">{folio}</strong></p>
                    <Button asChild>
                        <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                            <MessageCircle className="mr-2 h-4 w-4"/>
                            Reportar Pago por WhatsApp
                        </a>
                    </Button>
                </AlertDescription>
            </>
        )
      };
    case 'paused':
      return {
        variant: 'destructive' as const,
        content: (
            <>
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Negocio Pausado</AlertTitle>
                <AlertDescription>Tu negocio está actualmente pausado y no es visible para los clientes.</AlertDescription>
            </>
        )
      };
    default:
      return null;
  }
};


// The main component
export default function BusinessDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const businessId = params.id as string;

  const [business, setBusiness] = useState<Business | null>(null);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para los conteos de votos, se actualiza en tiempo real
  const [tagCounts, setTagCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (!businessId) {
      router.push('/dashboard');
      return;
    }

    const businessDocRef = doc(db, 'businesses', businessId);

    // Suscripción en tiempo real a los datos del negocio
    const unsubBusiness = onSnapshot(businessDocRef, async (businessSnap) => {
      if (businessSnap.exists() && (businessSnap.data().ownerId === user.uid || businessSnap.data()?.owners?.includes(user.uid))) {
        const businessData = { id: businessSnap.id, ...businessSnap.data() } as Business;
        setBusiness(businessData);
        
        // Actualizamos los conteos de tags directamente desde el snapshot del negocio
        setTagCounts(businessData.reviewTagCounts || {});

        // Fetch subcollections only if business exists and user is owner
        const collectionsToFetch = [
            { name: 'coupons', setter: setCoupons, type: 'coupon' as const },
            { name: 'events', setter: setEvents, type: 'event' as const },
            { name: 'jobs', setter: setJobs, type: 'job' as const }
        ];

        for (const { name, setter } of collectionsToFetch) {
            try {
                const q = query(collection(db, `businesses/${businessId}/${name}`), orderBy('createdAt', 'desc'));
                const snapshot = await getDocs(q);
                setter(snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) })));
            } catch (e) {
                console.error(`Error fetching ${name}:`, e);
                // Handle subcollection fetch error, maybe show a toast
            }
        }
        setLoading(false);
      } else {
        // Business doesn't exist or user is not the owner
        // toast({ title: "Sin permisos", description: "No tienes permisos para ver este negocio.", variant: "destructive" });
        router.push('/dashboard/mis-negocios');
      }
    }, (error) => {
        console.error("Error listening to business data:", error);
        // toast({ title: "Error", description: "No se pudo cargar la información del negocio.", variant: "destructive" });
        setLoading(false);
    });

    return () => unsubBusiness(); // Cleanup subscription on unmount

  }, [user, authLoading, businessId, router]);
  
  // Calcula los tags con votos para mostrar
  const tagsWithVotes = Object.entries(tagCounts)
    .map(([tagId, count]) => {
        const tagInfo = REVIEW_TAG_OPTIONS.find(t => t.id === tagId);
        return tagInfo ? { ...tagInfo, count } : null;
    })
    .filter((tag): tag is NonNullable<typeof tag> => tag !== null)
    .sort((a, b) => b.count - a.count);

  if (loading || authLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!business) {
    return <div className="text-center py-12">No se encontró el negocio o no tienes permiso para verlo.</div>;
  }

  const isBusinessActive = business.status === 'active';
  const statusInfo = getStatusInfo(business);

  const ActionButtonWrapper = ({ children, disabled, tooltipText }: { children: React.ReactNode, disabled: boolean, tooltipText: string }) => {
    if (disabled) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="w-full">{children}</div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{tooltipText}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }
    return <>{children}</>;
  };

  return (
    <div className="space-y-6">
      
      {statusInfo && (
        <Alert variant={statusInfo.variant}>
          {statusInfo.content}
        </Alert>
      )}
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{business.name}</h1>
          <p className="text-muted-foreground">Panel de control de tu negocio.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" asChild>
                <Link href={`/dashboard/mis-negocios/${businessId}/editar`}>
                    <Edit className="mr-2 h-4 w-4" /> Editar Negocio
                </Link>
            </Button>
            <Button asChild>
                <Link href={`/directorio/${businessId}`} target="_blank">
                    <ExternalLink className="mr-2 h-4 w-4" /> Ver Ficha Pública
                </Link>
            </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visitas al Perfil</CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{business.viewCount || 0}</div>
            <p className="text-xs text-muted-foreground">Visitas totales este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cupones</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{coupons.length}</div>
            <p className="text-xs text-muted-foreground">Cupones creados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.length}</div>
            <p className="text-xs text-muted-foreground">Eventos publicados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Empleos</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{jobs.length}</div>
            <p className="text-xs text-muted-foreground">Vacantes de empleo activas</p>
          </CardContent>
        </Card>
      </div>
      
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
           <CardHeader>
            <CardTitle>Estadísticas de Visitas</CardTitle>
            <CardDescription>Rendimiento de tu perfil en los últimos 7 días.</CardDescription>
           </CardHeader>
           <CardContent className="pl-2 h-[300px]">
             <StatsChart />
           </CardContent>
        </Card>
         <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ThumbsUp/> Opiniones de la Comunidad</CardTitle>
            <CardDescription>Lo que los clientes dicen de ti.</CardDescription>
          </CardHeader>
          <CardContent>
            {tagsWithVotes.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                    {tagsWithVotes.map(tag => (
                        <Badge key={tag.id} variant="secondary" className="px-3 py-1 text-sm">
                           <span className="mr-2">{tag.icon}</span> {tag.label} <span className="ml-2 font-bold">{tag.count}</span>
                        </Badge>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-8">Aún no hay opiniones de la comunidad. ¡Invita a tus clientes a votar en tu perfil público!</p>
            )}
          </CardContent>
        </Card>
       </div>

      <div className="grid gap-4 md:grid-cols-2">
         <Card>
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
              <ActionButtonWrapper disabled={!isBusinessActive} tooltipText="Tu negocio debe estar activo para gestionar contenido.">
                 <div className="grid grid-cols-2 gap-4">
                    <Button className="w-full" disabled={!isBusinessActive} asChild>
                        <Link href={`/dashboard/mis-negocios/${businessId}/cupones`}><Settings className="mr-2 h-4 w-4" /> Gestionar Cupones</Link>
                    </Button>
                    <Button className="w-full" disabled={!isBusinessActive} asChild>
                        <Link href={`/dashboard/mis-negocios/${businessId}/eventos`}><Calendar className="mr-2 h-4 w-4" /> Gestionar Eventos</Link>
                    </Button>
                    <Button className="w-full" disabled={!isBusinessActive} asChild>
                        <Link href={`/dashboard/mis-negocios/${businessId}/empleos`}><Briefcase className="mr-2 h-4 w-4" /> Gestionar Empleos</Link>
                    </Button>
                    <Button className="w-full" disabled={!isBusinessActive} asChild>
                        <Link href={`/dashboard/mis-negocios/${businessId}/calendario`}><Calendar className="mr-2 h-4 w-4" /> Configurar Calendario</Link>
                    </Button>
                 </div>
              </ActionButtonWrapper>
          </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Actividad Reciente</CardTitle>
                <CardDescription>Un resumen de lo último que has creado.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
                {jobs.length > 0 && <p className="mb-1">Último empleo publicado: <span className="font-semibold text-foreground">{jobs[0].title}</span></p>}
                {coupons.length > 0 && <p className="mb-1">Último cupón creado: <span className="font-semibold text-foreground">{coupons[0].title}</span></p>}
                {events.length > 0 && <p className="mb-1">Próximo evento: <span className="font-semibold text-foreground">{events[0].title}</span></p>}
                {coupons.length === 0 && events.length === 0 && jobs.length === 0 && (
                    <p>Aún no hay actividad. ¡Crea algo nuevo!</p>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
