
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { BookMarked, BarChart2, Eye, PlusCircle, Sparkles, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

function UserDashboard() {
  const { user } = useAuth();
  
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          ¡Hola, {user?.displayName || 'Usuario'}!
        </h1>
        <p className="text-muted-foreground">
          Bienvenido de nuevo a tu centro de control en OAXACA RED.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Negocios Registrados
            </CardTitle>
            <BookMarked className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">
              Negocios bajo tu administración
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Visitas a Perfiles (Total)
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">
              +15% que el mes pasado
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Actividad Reciente
            </CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+5</div>
            <p className="text-xs text-muted-foreground">
              Nuevas opiniones esta semana
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
            <CardDescription>
              Accede a las funciones más importantes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild size="lg" className="w-full">
              <Link href="/dashboard/registrar-negocio">
                <PlusCircle className="mr-2 h-5 w-5" />
                Registrar Nuevo Negocio
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary" className="w-full">
              <Link href="/dashboard/mis-negocios">
                <Eye className="mr-2 h-5 w-5" />
                Ver y Administrar Mis Negocios
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="bg-primary/10 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Sparkles className="text-primary"/>
                <span>Potencia tu Visibilidad</span>
            </CardTitle>
            <CardDescription>
              Atrae más clientes y accede a herramientas exclusivas mejorando tu plan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              Con nuestros planes de pago puedes publicar cupones, eventos, vacantes de empleo y mucho más.
            </p>
            <Button asChild variant="default">
                <Link href="/planes">
                    Comparar Planes
                </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      const roles = user.roles || [];
      if (roles.includes('admin')) {
        router.replace('/dashboard/admin');
      } else if (roles.includes('agent')) {
        router.replace('/dashboard/agent');
      } else if (roles.includes('municipality')) {
        router.replace('/dashboard/municipality');
      }
      // Si no es ninguno de esos, se queda aquí para mostrar el UserDashboard
    }
  }, [user, loading, router]);
  
  if (loading || !user || user.roles?.includes('admin') || user.roles?.includes('agent') || user.roles?.includes('municipality')) {
      // Muestra un loader mientras se decide a dónde redirigir o mientras carga
      return (
          <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
          </div>
      );
  }

  // Solo los usuarios sin un rol especial ven este dashboard
  return <UserDashboard />;
}
