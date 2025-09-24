
import { collectionGroup, getDocs, query, where, orderBy, Timestamp, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Ticket, Building, ExternalLink, Globe } from 'lucide-react';
import Image from 'next/image';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

async function getAllCoupons() {
    const couponsQuery = query(
        collectionGroup(db, 'coupons'), 
        where('status', '==', 'active'),
        where('expiresAt', '>', Timestamp.now()),
        orderBy('expiresAt', 'asc')
    );

    const couponsSnapshot = await getDocs(couponsQuery);
    const coupons = [];

    for (const couponDoc of couponsSnapshot.docs) {
        const couponData = couponDoc.data();
        const businessRef = couponDoc.ref.parent.parent;
        if (businessRef) {
            const businessSnap = await getDoc(businessRef);
            if (businessSnap.exists()) {
                const businessData = businessSnap.data();
                coupons.push({
                    id: couponDoc.id,
                    ...couponData,
                    businessName: businessData.businessName || 'Nombre no disponible',
                    businessLogo: businessData.logoUrl || null,
                    businessId: businessRef.id,
                    expiresAt: couponData.expiresAt.toDate(), // Convert Timestamp to Date
                });
            }
        }
    }

    return coupons;
}

export default async function CouponsPage() {
    const coupons = await getAllCoupons();

    return (
        <div className="container mx-auto px-4 py-12">
            <Card className="mb-8 bg-gradient-to-r from-amber-500/10 to-transparent border-l-4 border-amber-500">
                <CardHeader className="text-center">
                    <div className="flex items-center justify-center gap-4">
                        <Ticket className="h-10 w-10 text-amber-500" />
                        <div>
                             <CardTitle className="text-3xl font-headline">Cupones y Ofertas de la Comunidad</CardTitle>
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
                                    <CardTitle className="mt-1 text-lg">{coupon.title}</CardTitle>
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
                            <p className="text-xs text-amber-600 dark:text-amber-500">Expira el {format(coupon.expiresAt, "d 'de' LLLL, yyyy", { locale: es })}</p>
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
        </div>
    );
}
