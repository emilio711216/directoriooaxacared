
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
import { Loader2, Edit } from 'lucide-react';
import { notFound, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function ManageBusinessPage() {
  const params = useParams();
  const businessId = params.id as string;
  const [business, setBusiness] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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

    fetchBusiness();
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
          <p>Próximamente: Opciones para cambiar de plan, ver estadísticas, gestionar reseñas y más.</p>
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
    </div>
  );
}
