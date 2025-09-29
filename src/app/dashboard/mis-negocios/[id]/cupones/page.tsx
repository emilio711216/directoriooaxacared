
'use client';

import { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy, DocumentData } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/auth-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, PlusCircle, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Coupon } from '@/types/coupon';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ManageCouponsPage() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const businessId = params.id as string;
  
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !businessId) {
        setLoading(false);
        return;
    };

    const fetchCoupons = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, `businesses/${businessId}/coupons`), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const businessCoupons = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                expiresAt: data.expiresAt?.toDate(),
                createdAt: data.createdAt?.toDate(),
            } as Coupon
        });
        setCoupons(businessCoupons);
      } catch (error) {
        console.error("Error fetching coupons: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCoupons();
  }, [user, businessId]);

  if (loading || authLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Gestionar Cupones</h1>
            <p className="text-muted-foreground">Crea, edita y revisa tus promociones.</p>
        </div>
         <Button asChild>
            <Link href={`/dashboard/mis-negocios/${businessId}/cupones/crear`}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Crear Nuevo Cupón
            </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mis Cupones</CardTitle>
          <CardDescription>
            Listado de todos los cupones que has creado para este negocio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {coupons.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <h3 className="text-xl font-semibold">No has creado ningún cupón</h3>
              <p className="mt-2">¡Empieza a atraer clientes con una nueva promoción!</p>
            </div>
          ) : (
            <div className="space-y-4">
                {coupons.map(coupon => (
                    <Card key={coupon.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4">
                        <div className="flex-grow mb-4 sm:mb-0">
                            <h4 className="font-semibold text-lg">{coupon.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                <Badge variant={coupon.status === 'active' ? 'secondary' : 'outline'}>{coupon.status}</Badge>
                                {coupon.expiresAt && <span>Expira: {format(coupon.expiresAt, "d 'de' LLLL, yyyy", { locale: es })}</span>}
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <Button variant="outline" size="sm" asChild>
                                <Link href={`/dashboard/mis-negocios/${businessId}/cupones/${coupon.id}/editar`}>
                                    <Edit className="mr-2 h-4 w-4"/>
                                    Editar
                                </Link>
                            </Button>
                             <Button variant="destructive" size="sm">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Archivar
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
