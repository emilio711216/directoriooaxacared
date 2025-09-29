
'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import CouponForm from '@/app/dashboard/mis-negocios/[id]/cupones/coupon-form';

function EditCouponPage() {
    const params = useParams();
    const couponId = params.couponId as string;

    return <CouponForm couponId={couponId} />;
}

export default function EditCouponPageWrapper() {
    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Cargando editor de cupón...</p>
            </div>
        }>
            <EditCouponPage />
        </Suspense>
    );
}
