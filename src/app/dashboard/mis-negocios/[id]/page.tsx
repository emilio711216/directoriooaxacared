'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, PlusCircle, Edit, ShoppingCart, Calendar, Briefcase, BarChart2, ShieldAlert, Star } from 'lucide-react';
import Link from 'next/link';
import { Business } from '@/types/business';
import { Coupon } from '@/types/coupon';
import { Event } from '@/types/event';
import { Job } from '@/types/job';
import { Review } from '@/types/review';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

// Helper to get status message
const getStatusInfo = (status: string) => {
  switch (status) {
    case 'pending_review':
      return {
        title: 'Pendiente de Revisión',
        description: 'Tu negocio está siendo revisado por nuestro equipo. Te notificaremos cuando esté activo.',
        variant: 'default' as const,
        icon: <ShieldAlert className="h-4 w-4 text-amber-500" />
      };
    case 'pending_payment':
      return {
        title: 'Pago Pendiente',
        description: 'Se requiere un pago para activar tu negocio. Por favor, completa el proceso de pago.',
        variant: 'default' as const,
        icon: <ShieldAlert className="h-4 w-4 text-amber-500" />
      };
    case 'paused':
      return {
        title: 'Negocio Pausado',
        description: 'Tu negocio está actualmente pausado y no es visible para los clientes.',
        variant: 'destructive' as const,
        icon: <ShieldAlert className="h-4 w-4" />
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
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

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

    const fetchBusinessData = async () => {
      try {
        const businessDocRef = doc(db, 'businesses', businessId);
        const businessSnap = await getDoc(businessDocRef);

        if (businessSnap.exists() && businessSnap.data().ownerId === user.uid) {
          const businessData = { id: businessSnap.id, ...businessSnap.data() } as Business;
          setBusiness(businessData);

          // Fetch related items
          const couponsQuery = query(collection(db, 'coupons'), where('businessId', '==', businessId), orderBy('createdAt', 'desc'));
          const eventsQuery = query(collection(db, 'events'), where('businessId', '==', businessId), orderBy('createdAt', 'desc'));
          const jobsQuery = query(collection(db, 'jobs'), where('businessId', '==', businessId), orderBy('createdAt', 'desc'));
          const reviewsQuery = query(collection(db, 'reviews'), where('businessId', '==', businessId), orderBy('createdAt', 'desc'));


          const [couponsSnap, eventsSnap, jobsSnap, reviewsSnap] = await Promise.all([
            getDocs(couponsQuery),
            getDocs(eventsQuery),
            getDocs(jobsQuery),
            getDocs(reviewsQuery)
          ]);

          setCoupons(couponsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon)));
          setEvents(eventsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event)));
          setJobs(jobsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job)));
          setReviews(reviewsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));

        } else {
          // Handle case where business doesn't exist or user is not the owner
          router.push('/dashboard/mis-negocios');
        }
      } catch (error) {
        console.error("Error fetching business data:", error);
        // Handle error appropriately, e.g., show a toast notification
      } finally {
        setLoading(false);
      }
    };

    fetchBusinessData();
  }, [user, authLoading, businessId, router]);

  if (loading || authLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!business) {
    return <div className="text-center py-12">No se encontró el negocio o no tienes permiso para verlo.</div>;
  }

  const isBusinessActive = business.status === 'active';
  const statusInfo = getStatusInfo(business.status);

  // Wrapper component for tooltip logic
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
          {statusInfo.icon}
          <AlertTitle>{statusInfo.title}</AlertTitle>
          <AlertDescription>
            {statusInfo.description}
          </AlertDescription>
        </Alert>
      )}
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{business.name}</h1>
          <p className="text-muted-foreground">Panel de control de tu negocio.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/dashboard/mis-negocios/${businessId}/editar`}>
            <Edit className="mr-2 h-4 w-4" /> Editar Negocio
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Opiniones</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reviews.length}</div>
            <p className="text-xs text-muted-foreground">Opiniones totales recibidas</p>
             <ActionButtonWrapper disabled={!isBusinessActive} tooltipText="Tu negocio debe estar activo para gestionar opiniones.">
              <Button className="mt-4 w-full" disabled={!isBusinessActive} asChild>
                <Link href={`/dashboard/mis-negocios/${businessId}/opiniones`}>
                  <Star className="mr-2 h-4 w-4" /> Ver Opiniones
                </Link>
              </Button>
            </ActionButtonWrapper>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cupones</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{coupons.length}</div>
            <p className="text-xs text-muted-foreground">Cupones activos creados</p>
             <ActionButtonWrapper disabled={!isBusinessActive} tooltipText="Tu negocio debe estar activo para crear cupones.">
              <Button className="mt-4 w-full" disabled={!isBusinessActive} asChild>
                <Link href={`/dashboard/mis-negocios/${businessId}/cupones/crear`}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Crear Cupón
                </Link>
              </Button>
            </ActionButtonWrapper>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.length}</div>
            <p className="text-xs text-muted-foreground">Próximos eventos publicados</p>
            <ActionButtonWrapper disabled={!isBusinessActive} tooltipText="Tu negocio debe estar activo para crear eventos.">
              <Button className="mt-4 w-full" disabled={!isBusinessActive} asChild>
                <Link href={`/dashboard/mis-negocios/${businessId}/eventos/crear`}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Crear Evento
                </Link>
              </Button>
            </ActionButtonWrapper>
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
             <ActionButtonWrapper disabled={!isBusinessActive} tooltipText="Tu negocio debe estar activo para publicar empleos.">
              <Button className="mt-4 w-full" disabled={!isBusinessActive} asChild>
                <Link href={`/dashboard/mis-negocios/${businessId}/empleos/crear`}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Publicar Empleo
                </Link>
              </Button>
            </ActionButtonWrapper>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Calendario</CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{business.calendarSettings?.type !== 'disabled' ? 'Activado' : 'Desactivado'}</div>
            <p className="text-xs text-muted-foreground">Citas y reservaciones</p>
             <ActionButtonWrapper disabled={!isBusinessActive} tooltipText="Tu negocio debe estar activo para configurar el calendario.">
              <Button className="mt-4 w-full" disabled={!isBusinessActive} asChild>
                <Link href={`/dashboard/mis-negocios/${businessId}/calendario`}>
                  <Calendar className="mr-2 h-4 w-4" /> Configurar
                </Link>
              </Button>
            </ActionButtonWrapper>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
            <CardHeader>
                <CardTitle>Actividad Reciente</CardTitle>
                <CardDescription>Un resumen de lo último que has creado.</CardDescription>
            </CardHeader>
            <CardContent>
                {reviews.length > 0 && <p>Última opinión recibida: {reviews[0].rating} estrellas</p>}
                {coupons.length > 0 && <p>Último cupón: {coupons[0].title}</p>}
                {events.length > 0 && <p>Último evento: {events[0].title}</p>}
                {jobs.length > 0 && <p>Último empleo: {jobs[0].title}</p>}
                {reviews.length === 0 && coupons.length === 0 && events.length === 0 && jobs.length === 0 && (
                    <p className="text-muted-foreground">Aún no hay actividad. ¡Crea algo nuevo!</p>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
