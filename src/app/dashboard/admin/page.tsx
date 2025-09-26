
'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs,getCountFromServer } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ExternalLink, ShieldCheck, Users, Building, BookMarked, Loader2 } from 'lucide-react';

export default function AdminPage() {
    const [pendingCount, setPendingCount] = useState(0);
    const [userCount, setUserCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchCounts() {
            try {
                // Get pending businesses count
                const pendingQuery = query(collection(db, 'businesses'), where('status', '==', 'pending_review'));
                const pendingSnapshot = await getCountFromServer(pendingQuery);
                setPendingCount(pendingSnapshot.data().count);

                // Get total users count
                const usersQuery = collection(db, 'users');
                const usersSnapshot = await getCountFromServer(usersQuery);
                setUserCount(usersSnapshot.data().count);

            } catch (error) {
                console.error("Error fetching admin counts: ", error);
            } finally {
                setLoading(false);
            }
        }

        fetchCounts();
    }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <ShieldCheck className="h-8 w-8 text-primary"/>
                <div>
                  <CardTitle className="text-2xl">Panel de Administrador</CardTitle>
                  <CardDescription>
                    Gestión general de la plataforma OAXACA RED.
                  </CardDescription>
                </div>
            </div>
            <Button asChild variant="outline">
              <Link href="/" target="_blank">
                <ExternalLink className="mr-2 h-4 w-4" />
                Ver Sitio Público
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p>
            Bienvenido al centro de control. Desde aquí podrás aprobar negocios, gestionar usuarios, y configurar las categorías y planes del directorio.
          </p>
        </CardContent>
      </Card>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/dashboard/admin/negocios-pendientes">
          <Card className="hover:border-primary/50 hover:bg-primary/5 transition-colors h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5"/>
                <span>Negocios Pendientes</span>
              </CardTitle>
              <CardDescription>Revisa y aprueba nuevos negocios.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? <Loader2 className="h-8 w-8 animate-spin" /> : <p className="text-3xl font-bold">{pendingCount}</p>}
              <p className="text-xs text-muted-foreground">negocios esperando revisión</p>
            </CardContent>
          </Card>
        </Link>
         <Card className="hover:border-primary/50 hover:bg-primary/5 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5"/>
              <span>Gestión de Usuarios</span>
            </CardTitle>
            <CardDescription>Busca usuarios y modifica sus roles.</CardDescription>
          </CardHeader>
           <CardContent>
             {loading ? <Loader2 className="h-8 w-8 animate-spin" /> : <p className="text-3xl font-bold">{userCount}</p>}
             <p className="text-xs text-muted-foreground">usuarios registrados</p>
          </CardContent>
        </Card>
         <Card className="hover:border-primary/50 hover:bg-primary/5 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookMarked className="h-5 w-5"/>
              <span>Contenido General</span>
            </CardTitle>
            <CardDescription>Administra categorías, etiquetas y más.</CardDescription>
          </CardHeader>
           <CardContent>
            <Button variant="outline">Ir a Contenido</Button>
          </CardContent>
        </Card>
      </div>
      
    </div>
  );
}
