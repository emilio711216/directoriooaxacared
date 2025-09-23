
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tag, Calendar, Scissors, Sparkles, Percent, Tally1 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Link from 'next/link';

export type Coupon = {
  id: string;
  businessId: string;
  businessName: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  code?: string;
  validUntil: string | Date;
  isLimited: boolean;
  quantity?: number;
  claimed?: number;
};

interface CouponCardProps {
  coupon: Coupon;
}

export default function CouponCard({ coupon }: CouponCardProps) {
  const validUntilDate = new Date(coupon.validUntil);
  const isExpired = validUntilDate < new Date();
  const quantityLeft = (coupon.quantity || 0) - (coupon.claimed || 0);

  const discountDisplay = coupon.discountType === 'percentage'
    ? `${coupon.discountValue}%`
    : `$${coupon.discountValue.toFixed(2)}`;

  const DiscountIcon = coupon.discountType === 'percentage' ? Percent : Tally1;

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-lg relative">
        <div 
            className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-accent"
            aria-hidden="true"
        />
        {coupon.isLimited && coupon.quantity && quantityLeft < 10 && quantityLeft > 0 && (
             <Badge variant="destructive" className="absolute top-4 right-4 z-10">¡Últimos {quantityLeft}!</Badge>
        )}
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                 <CardDescription>
                    <Link href={`/directorio/${coupon.businessId}`} className="hover:underline text-muted-foreground">
                        {coupon.businessName}
                    </Link>
                </CardDescription>
                <CardTitle>
                    {coupon.title}
                </CardTitle>
            </div>
            <div className="flex flex-col items-center justify-center p-2 rounded-md bg-primary/10 text-primary font-bold">
                 <DiscountIcon className="h-5 w-5" />
                 <span className="text-lg">{discountDisplay}</span>
            </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <p className="text-muted-foreground line-clamp-3">{coupon.description}</p>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4 text-primary" />
            <span>
                Válido hasta el {format(validUntilDate, "d 'de' MMMM, yyyy", { locale: es })}
            </span>
        </div>

        {coupon.code && (
            <div className="flex items-center gap-2 text-sm">
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span className="font-semibold">Código:</span>
                <Badge variant="outline" className="text-md font-mono tracking-widest">{coupon.code}</Badge>
            </div>
        )}
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full" disabled={isExpired}>
            <Link href={`/comunidad/cupones/${coupon.id}`}>
                <Scissors className="mr-2 h-4 w-4" />
                {isExpired ? 'Expirado' : 'Obtener Cupón'}
            </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
