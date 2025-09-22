
'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, DocumentData } from 'firebase/firestore';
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
import { Loader2, Edit, ThumbsUp, BarChart, ExternalLink } from 'lucide-react';
import { notFound, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getReviewTagCounts } from '@/ai/flows/manage-review-tags';
import { REVIEW_TAG_OPTIONS } from '@/lib/data/review-tags';
import { Skeleton } from '@/components/ui/skeleton';
import StatsChart from './stats-chart';

export default function ManageBusinessPage() {
  const params = useParams();
  const businessId = params.id as string;
  const [business, setBusiness] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);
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

  // Datos simulados para las estadísticas
  const simulatedStats = {
    totalViews: (business.businessName.length * 37) % 1000 + 150,
    websiteClicks: Math.floor(((business.businessName.length * 13) % 100 + 10) / 2),
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Panel de Control: {business.businessName}</CardTitle>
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
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart />
            <span>Estadísticas (Próximamente)</span>
          </CardTitle>
           <CardDescription>
            Un resumen del rendimiento de tu ficha en el directorio. Estos son datos de ejemplo.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center">
                <div className="p-4 bg-secondary/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Visitas Totales</p>
                    <p className="text-3xl font-bold">{simulatedStats.totalViews}</p>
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
             Nota: La funcionalidad completa de estadísticas está en desarrollo. Los datos mostrados son de demostración.
           </p>
        </CardFooter>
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
  );
}

