'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, DocumentData } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/auth-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, PlusCircle, ExternalLink, Settings } from 'lucide-react';
import Link from 'next/link';

interface Business extends DocumentData {
    id: string;
    businessName: string;
    status: 'pending_review' | 'pending_payment' | 'active' | 'rejected' | 'paused';
    createdAt: any;
}

const statusLabels: Record<Business['status'], string> = {
    pending_review: 'Pendiente de Revisión',
    pending_payment: 'Pendiente de Pago',
    active: 'Activo',
    rejected: 'Rechazado',
    paused: 'Pausado'
};

const statusColors: Record<Business['status'], string> = {
    pending_review: 'bg-yellow-500',
    pending_payment: 'bg-blue-500',
    active: 'bg-green-500',
    rejected: 'bg-red-500',
    paused: 'bg-gray-500'
};


export default function MisNegociosPage() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        setLoading(false);
        return;
    };

    const fetchBusinesses = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'businesses'), where('ownerId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        const userBusinesses = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        } as Business));
        
        // Ordenar por fecha de creación descendente
        userBusinesses.sort((a, b) => {
            const dateA = a.createdAt?.toDate() || 0;
            const dateB = b.createdAt?.toDate() || 0;
            return dateB - dateA;
        });

        setBusinesses(userBusinesses);
      } catch (error) {
        console.error("Error fetching user's businesses: ", error);
        // Aquí podrías mostrar un toast de error
      } finally {
        setLoading(false);
      }
    };

    fetchBusinesses();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
                <CardTitle>Mis Negocios</CardTitle>
                <CardDescription>
                    Aquí puedes ver y gestionar todos los negocios que has registrado.
                </CardDescription>
            </div>
             <Button asChild>
                <Link href="/dashboard/registrar-negocio">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Registrar Nuevo Negocio
                </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {businesses.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <h3 className="text-xl font-semibold">Aún no tienes negocios registrados</h3>
              <p className="mt-2">¡Empieza ahora! Registra tu primer negocio para que aparezca en el directorio.</p>
            </div>
          ) : (
            <div className="space-y-4">
                {businesses.map(business => (
                    <Card key={business.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4">
                        <div className="flex-grow mb-4 sm:mb-0">
                            <h4 className="font-semibold text-lg">{business.businessName}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                <span className={`h-2 w-2 rounded-full ${statusColors[business.status] || 'bg-gray-400'}`}></span>
                                <span>{statusLabels[business.status] || business.status}</span>
                                <span className="mx-1">•</span>
                                <span>Registrado el: {business.createdAt?.toDate().toLocaleDateString('es-MX') || 'Fecha no disponible'}</span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <Button variant="outline" size="sm" asChild>
                                <Link href={`/directorio/${business.id}`} target="_blank">
                                    <ExternalLink className="mr-2 h-4 w-4"/>
                                    Ver Ficha
                                </Link>
                            </Button>
                            <Button variant="secondary" size="sm" asChild>
                                <Link href={`/dashboard/mis-negocios/${business.id}`}>
                                    <Settings className="mr-2 h-4 w-4" />
                                    Gestionar
                                </Link>
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
