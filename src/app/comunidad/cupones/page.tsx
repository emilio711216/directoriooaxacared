
'use client';

import { collectionGroup, getDocs, query, where, orderBy, Timestamp, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Ticket, Building, Globe, Info, Clock, Scissors, Tag, QrCode } from 'lucide-react';
import Image from 'next/image';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { QRCode } from 'qrcode.react';

const convertTimestamp = (timestamp: any) => {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    if (timestamp instanceof Date) {
        return timestamp;
    }
    return new Date(); 
};

function useCoupons() {
    const [coupons, setCoupons] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function getAllCoupons() {
            try {
                const couponsQuery = query(
                    collectionGroup(db, 'coupons'), 
                    where('status', '==', 'active'),
                    where('expiresAt', '>', Timestamp.now()),
                    orderBy('expiresAt', 'asc')
                );

                const couponsSnapshot = await getDocs(couponsQuery);
                const couponsData = [];

                for (const couponDoc of couponsSnapshot.docs) {
                    const couponData = couponDoc.data();
                    const businessRef = couponDoc.ref.parent.parent;
                    if (businessRef) {
                        const businessSnap = await getDoc(businessRef);
                        if (businessSnap.exists()) {
                            const businessData = businessSnap.data();
                            couponsData.push({
                                id: couponDoc.id,
                                ...couponData,
                                businessName: businessData.businessName || 'Nombre no disponible',
                                businessLogo: businessData.logoUrl || null,
                                businessId: businessRef.id,
                                expiresAt: couponData.expiresAt ? convertTimestamp(couponData.expiresAt) : null,
                            });
                        }
                    }
                }
                setCoupons(couponsData);
            } catch (error) {
                console.error("Error fetching coupons:", error);
            } finally {
                setLoading(false);
            }
        }
        getAllCoupons();
    }, []);
    
    return { coupons, loading };
}


export default function CouponsPage() {
    const { coupons, loading } = useCoupons();
    const [selectedCoupon, setSelectedCoupon] = useState<any | null>(null);
    const [pageUrl, setPageUrl] = useState('');

    useEffect(() => {
      // Ensure this runs only on the client
      setPageUrl(window.location.origin);
    }, []);


    if (loading) {
        return (
             <div className="container mx-auto px-4 py-12">
                <Card className="mb-8 bg-gradient-to-r from-amber-500/10 to-transparent border-l-4 border-amber-500">
                    <CardHeader className="text-center">
                        <div className="flex items-center justify-center gap-4">
                            <Ticket className="h-10 w-10 text-amber-500" />
                            <div>
                                 <CardTitle className="text-3xl font-headline text-center">Cupones y Ofertas de la Comunidad</CardTitle>
                                <CardDescription className="text-lg">Aprovecha descuentos y promociones exclusivas de negocios locales.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                </Card>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({length: 6}).map((_, i) => (
                        <Card key={i}><CardContent className="p-4"><Skeleton className="h-48" /></CardContent></Card>
                    ))}
                </div>
             </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <Card className="mb-8 bg-gradient-to-r from-amber-500/10 to-transparent border-l-4 border-amber-500">
                <CardHeader className="text-center">
                    <div className="flex items-center justify-center gap-4">
                        <Ticket className="h-10 w-10 text-amber-500" />
                        <div>
                             <CardTitle className="text-3xl font-headline text-center">Cupones y Ofertas de la Comunidad</CardTitle>
                            <CardDescription className="text-lg">Aprovecha descuentos y promociones exclusivas de negocios locales.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {coupons.length > 0 ? coupons.map((coupon: any) => (
                    <Card key={coupon.id} id={coupon.id} className="flex flex-col justify-between hover:shadow-lg transition-shadow duration-200">
                        <CardHeader>
                           <div className="flex items-start gap-3">
                               {coupon.businessLogo && (
                                    <div className="relative h-12 w-12 rounded-md overflow-hidden flex-shrink-0">
                                        <Image src={coupon.businessLogo} alt={`Logo de ${coupon.businessName}`} fill className="object-cover" />
                                    </div>
                                )}
                                <div>
                                    <Link href={`/directorio/${coupon.businessId}`} className="text-sm font-medium hover:underline flex items-center gap-1"><Building size={14}/>{coupon.businessName}</Link>
                                    <CardTitle className="mt-1 text-lg">
                                        <button onClick={() => setSelectedCoupon(coupon)} className="text-left hover:underline">{coupon.title}</button>
                                    </CardTitle>
                                </div>
                           </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground mb-4 h-20 overflow-hidden">{coupon.description}</p>
                            <div className="flex justify-between items-center">
                                {coupon.code ? 
                                    <Badge variant="secondary" className="text-md font-mono">{coupon.code}</Badge> : <div></div>
                                }
                                {coupon.discountValue && 
                                    <Badge variant="default" className="text-lg">{coupon.discountValue}{coupon.discountType === 'percentage' && '%'}</Badge>
                                }
                            </div>
                        </CardContent>
                         <div className="p-4 pt-0 text-center">
                            {coupon.expiresAt ? (
                                <p className="text-xs text-amber-600 dark:text-amber-500">Expira el {format(coupon.expiresAt, "d 'de' LLLL, yyyy", { locale: es })}</p>
                            ): <p className="text-xs text-muted-foreground">No expira</p>}
                        </div>
                    </Card>
                )) : (
                    <div className="col-span-full text-center py-16 border rounded-lg">
                        <Globe className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-semibold">No hay cupones disponibles</h3>
                        <p className="mt-2 text-sm text-muted-foreground">No hay promociones activas en este momento. ¡Vuelve pronto!</p>
                    </div>
                )}
            </div>

            <Sheet open={!!selectedCoupon} onOpenChange={(isOpen) => !isOpen && setSelectedCoupon(null)}>
                <SheetContent className="w-full max-w-lg overflow-y-auto">
                    {selectedCoupon && (
                        <>
                            <SheetHeader className="mb-6 text-center">
                                <div className="flex justify-center mb-4">{selectedCoupon.businessLogo && <Image src={selectedCoupon.businessLogo} alt={`Logo de ${selectedCoupon.businessName}`} width={80} height={80} className="rounded-lg object-cover" />}</div>
                                <SheetTitle className="text-2xl font-headline">{selectedCoupon.title}</SheetTitle>
                                <SheetDescription>
                                    Ofrecido por <Link href={`/directorio/${selectedCoupon.businessId}`} className="font-bold text-primary hover:underline">{selectedCoupon.businessName}</Link>
                                </SheetDescription>
                            </SheetHeader>
                             <div className="space-y-6">
                                <div className="text-center">
                                     {selectedCoupon.discountValue && 
                                        <Badge variant="default" className="text-2xl h-auto py-2 px-4">{selectedCoupon.discountValue}{selectedCoupon.discountType === 'percentage' && '%'}</Badge>
                                    }
                                </div>
                                <Separator/>
                                <div>
                                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Info size={18}/> Descripción</h4>
                                    <p className="text-muted-foreground whitespace-pre-wrap">{selectedCoupon.description}</p>
                                </div>
                                {selectedCoupon.code && (
                                     <>
                                        <Separator/>
                                        <div>
                                            <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Tag size={18}/> Código de Descuento</h4>
                                            <p className="text-center font-mono text-2xl p-4 bg-secondary rounded-lg">{selectedCoupon.code}</p>
                                            <p className="text-xs text-center text-muted-foreground mt-2">Muestra este código en el establecimiento para validarlo.</p>
                                        </div>
                                     </>
                                )}
                                 <Separator/>
                                 <div>
                                     <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><QrCode size={18}/> Código QR</h4>
                                     <div className="p-4 bg-white rounded-lg flex justify-center">
                                         <QRCode value={`${pageUrl}/directorio/${selectedCoupon.businessId}`} size={200} />
                                     </div>
                                     <p className="text-xs text-center text-muted-foreground mt-2">Escanea este código para ver la ficha del negocio.</p>
                                 </div>
                                {selectedCoupon.terms && (
                                     <>
                                        <Separator/>
                                        <div>
                                            <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Scissors size={18}/> Términos y Condiciones</h4>
                                            <p className="text-muted-foreground whitespace-pre-wrap text-sm">{selectedCoupon.terms}</p>
                                        </div>
                                     </>
                                )}
                                {selectedCoupon.expiresAt && (
                                    <>
                                        <Separator/>
                                        <div>
                                            <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Clock size={18}/> Validez</h4>
                                            <p className="text-muted-foreground">Este cupón es válido hasta el <span className="font-bold">{format(selectedCoupon.expiresAt, "d 'de' LLLL, yyyy", { locale: es })}</span>.</p>
                                        </div>
                                    </>
                                )}
                             </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>

        </div>
    );
}
