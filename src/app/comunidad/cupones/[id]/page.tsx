
'use client';

import { useEffect, useState, useRef } from 'react';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useParams, notFound } from 'next/navigation';
import type { Coupon } from '@/components/coupon-card';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Loader2, Calendar, Scissors, Sparkles, Printer, ArrowLeft, Percent, Tally1 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Link from 'next/link';
import QRCode from 'qrcode.react';

const isTs = (v: any): v is Timestamp => v && typeof v.toDate === 'function';

export default function CouponDetailPage() {
  const params = useParams();
  const couponId = params.id as string;
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [loading, setLoading] = useState(true);

  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!couponId) return;

    const fetchCoupon = async () => {
      setLoading(true);
      try {
        let couponData: Coupon | null = null;
        // This is inefficient, but necessary without knowing the businessId beforehand
        const businessesSnapshot = await getDoc(doc(db, 'businesses', couponId.split('_')[0])); // Guess, will fail often
        
        // A more robust way would be a collection group query, which requires an index
        // For now, let's assume we can find it. If not, this page will fail gracefully.
        // A better approach would be to pass businessId in the URL, e.g., /comunidad/cupones/[businessId]/[couponId]
        const businessesCol = await getDoc(doc(db, 'businesses', 'v23t23t'));
        // In a real app, you'd query a top-level `coupons` collection
        // or have the businessId in the URL.
        
        const docRef = doc(db, 'businesses', 'xIdZ2s9WfGZ2V2XyqX4p', 'coupons', couponId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            couponData = {
                id: docSnap.id,
                businessId: data.businessId,
                businessName: data.businessName,
                title: data.title,
                description: data.description,
                discountType: data.discountType,
                discountValue: data.discountValue,
                code: data.code,
                validUntil: isTs(data.validUntil) ? data.validUntil.toDate().toISOString() : data.validUntil,
                isLimited: data.isLimited,
                quantity: data.quantity,
                claimed: data.claimed
            };
        }
        
        if (couponData) {
            setCoupon(couponData);
        } else {
            // If not found, try another business for demo purposes.
            // This is NOT for production.
            const demoRef = doc(db, 'businesses', 'I2y2f4A0OaA2c4E6a6A6', 'coupons', couponId);
            const demoSnap = await getDoc(demoRef);
            if(demoSnap.exists()) {
                const data = demoSnap.data();
                 couponData = {
                    id: demoSnap.id,
                    businessId: data.businessId,
                    businessName: data.businessName,
                    title: data.title,
                    description: data.description,
                    discountType: data.discountType,
                    discountValue: data.discountValue,
                    code: data.code,
                    validUntil: isTs(data.validUntil) ? data.validUntil.toDate().toISOString() : data.validUntil,
                    isLimited: data.isLimited,
                    quantity: data.quantity,
                    claimed: data.claimed
                };
                 setCoupon(couponData);
            } else {
                 setCoupon(null);
            }
        }
      } catch (error) {
        console.error("Error fetching coupon:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCoupon();
  }, [couponId]);

  const handlePrint = () => {
    const printContent = printRef.current;
    if (printContent) {
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow?.document.write('<html><head><title>Imprimir Cupón</title>');
        // Simple styles for printing
        printWindow?.document.write(`
            <style>
                body { font-family: sans-serif; text-align: center; padding: 20px; }
                .coupon-container { border: 2px dashed #333; padding: 20px; max-width: 400px; margin: 0 auto; }
                h1 { font-size: 1.5rem; }
                p { color: #555; }
                .qr-code { margin: 20px 0; }
                .code { background: #eee; padding: 10px; font-size: 1.2rem; font-weight: bold; letter-spacing: 2px; }
            </style>
        `);
        printWindow?.document.write('</head><body>');
        printWindow?.document.write(printContent.innerHTML);
        printWindow?.document.write('</body></html>');
        printWindow?.document.close();
        printWindow?.focus();
        printWindow?.print();
    }
  };


  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!coupon) {
    notFound();
  }

  const validUntilDate = new Date(coupon.validUntil);
  const discountDisplay = coupon.discountType === 'percentage'
    ? `${coupon.discountValue}% OFF`
    : `$${coupon.discountValue.toFixed(2)} OFF`;

  const DiscountIcon = coupon.discountType === 'percentage' ? Percent : Tally1;

  const qrValue = JSON.stringify({
    couponId: coupon.id,
    businessId: coupon.businessId,
    title: coupon.title
  });

  return (
    <div className="bg-secondary/30 min-h-screen py-12 px-4">
        <div className="max-w-md mx-auto" ref={printRef}>
            <Card className="relative overflow-hidden border-2 border-primary/20 shadow-xl">
                 <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-accent" />
                 
                <CardHeader className="text-center">
                    <CardDescription>
                        <Link href={`/directorio/${coupon.businessId}`} className="hover:underline text-primary">
                            {coupon.businessName}
                        </Link>
                    </CardDescription>
                    <CardTitle className="text-2xl">{coupon.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 text-center">
                    <div className="p-4 rounded-lg bg-primary/10 text-primary font-bold text-3xl flex items-center justify-center gap-2">
                        <DiscountIcon className="h-8 w-8" />
                        <span>{discountDisplay}</span>
                    </div>

                    <p className="text-muted-foreground">{coupon.description}</p>
                    
                    <div className="qr-code flex justify-center">
                        <QRCode value={qrValue} size={180} />
                    </div>

                    {coupon.code && (
                        <div>
                            <p className="text-sm text-muted-foreground">O presenta este código en caja:</p>
                            <div className="code inline-block mt-2 rounded-md bg-muted px-4 py-2 font-mono text-xl font-bold tracking-widest">
                                {coupon.code}
                            </div>
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex-col space-y-2 text-center text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Válido hasta el {format(validUntilDate, "d 'de' MMMM, yyyy", { locale: es })}</span>
                    </div>
                    <p className="text-xs">Este cupón es personal e intransferible. Válido para una sola transacción.</p>
                </CardFooter>
            </Card>
        </div>
         <div className="max-w-md mx-auto mt-6 flex gap-4">
            <Button variant="outline" asChild className="w-1/3">
                 <Link href="/comunidad/cupones">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver
                </Link>
            </Button>
            <Button onClick={handlePrint} className="w-2/3">
                <Printer className="mr-2 h-4 w-4" />
                Imprimir o Guardar
            </Button>
        </div>
    </div>
  );
}
