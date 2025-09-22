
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
import { Loader2, Edit, ThumbsUp } from 'lucide-react';
import { notFound, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getReviewTagCounts } from '@/ai/flows/manage-review-tags';
import { REVIEW_TAG_OPTIONS } from '@/lib/data/review-tags';
import { Skeleton } from '@/components/ui/skeleton';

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
    // This will render the not-found.tsx file in the nearest parent segment
    notFound();
  }
  
  if (!business) {
    return null; // or some other placeholder
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Panel de Control: {business.businessName}</CardTitle>
          <CardDescription>
            Aquí podrás editar la información, cambiar de plan y ver las
            estadísticas de tu negocio.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <p className="font-semibold text-lg mb-4">Próximamente:</p>
           <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Opciones para cambiar de plan y ver detalles de suscripción.</li>
              <li>Gráficas con estadísticas de visitas a tu ficha pública.</li>
              <li>Herramientas para crear y gestionar cupones de descuento.</li>
           </ul>
        </CardContent>
         <CardFooter>
          <Button asChild>
            <Link href={`/dashboard/mis-negocios/${business.id}/editar`}>
              <Edit className="mr-2 h-4 w-4" />
              Editar Información
            </Link>
          </Button>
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

