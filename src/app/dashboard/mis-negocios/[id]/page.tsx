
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
} from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { notFound } from 'next/navigation';

export default function ManageBusinessPage({ params }: { params: { id: string } }) {
  const [business, setBusiness] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!params.id) return;

    const fetchBusiness = async () => {
      try {
        const docRef = doc(db, 'businesses', params.id);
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
  }, [params.id]);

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
          <CardTitle>Gestionar: {business.businessName}</CardTitle>
          <CardDescription>
            Aquí podrás editar la información, cambiar de plan y ver las
            estadísticas de tu negocio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Próximamente: Opciones para cambiar de plan y más.</p>
        </CardContent>
      </Card>
    </div>
  );
}
