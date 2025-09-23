
// app/comunidad/cupones/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, orderBy, query, where, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import CouponCard, { type Coupon } from '@/components/coupon-card';
import { Loader2 } from 'lucide-react';
import { Tag } from 'lucide-react';

const isTs = (v: any): v is { toDate: () => Date } =>
  v && typeof v.toDate === 'function';

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAllCoupons() {
      setLoading(true);
      try {
        const allCoupons: Coupon[] = [];
        const today = new Date();
        
        // Esta es una query compuesta que necesitará un índice en Firestore.
        // El error de la consola te dará un enlace para crearlo automáticamente.
        const couponsQuery = query(
            collection(db, 'businesses'),
        );
        const businessSnapshot = await getDocs(couponsQuery);

        for (const businessDoc of businessSnapshot.docs) {
             const couponsSubcollectionQuery = query(
                collection(db, 'businesses', businessDoc.id, 'coupons'),
                where('validUntil', '>=', today)
            );
            const couponsSnapshot = await getDocs(couponsSubcollectionQuery);
            couponsSnapshot.forEach(doc => {
              const data = doc.data();
              if (isTs(data.validUntil)) {
                  allCoupons.push({
                      id: doc.id,
                      businessId: data.businessId ?? '',
                      businessName: data.businessName ?? '',
                      title: data.title ?? '',
                      description: data.description ?? '',
                      code: data.code ?? undefined,
                      validUntil: data.validUntil.toDate().toISOString(),
                      isLimited: !!data.isLimited,
                      quantity: typeof data.quantity === 'number' ? data.quantity : undefined,
                      claimed: typeof data.claimed === 'number' ? data.claimed : undefined,
                  });
              }
            });
        }
        
        // Ordenar todos los cupones por fecha de vencimiento
        allCoupons.sort((a,b) => new Date(a.validUntil).getTime() - new Date(b.validUntil).getTime());

        setCoupons(allCoupons);

      } catch (error) {
        console.error("Error fetching coupons:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchAllCoupons();
  }, []);

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-center font-headline text-4xl font-bold text-foreground">
        Cupones y Ofertas Especiales
      </h1>
      {loading ? (
         <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
         </div>
      ) : coupons.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coupons.map((coupon) => (
            <CouponCard key={coupon.id} coupon={coupon} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center text-muted-foreground bg-secondary/50 rounded-lg">
          <Tag className="mx-auto h-12 w-12 text-primary" />
          <h3 className="mt-4 text-xl font-semibold">No hay cupones disponibles</h3>
          <p className="mt-2">Los negocios de la comunidad publican ofertas constantemente. ¡Vuelve a consultar pronto!</p>
        </div>
      )}
    </div>
  );
}
