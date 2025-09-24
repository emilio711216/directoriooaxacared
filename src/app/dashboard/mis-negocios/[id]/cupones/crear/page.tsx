'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { couponSchema, type CouponFormData } from '@/schemas/coupon.schema';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { PLANES, PlanId } from '@/config/plans';
import { Loader2, AlertTriangle, Calendar as CalendarIcon } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';


function CouponForm() {
    const { toast } = useToast();
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();
    const businessId = params.id as string;
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<CouponFormData>({
        resolver: zodResolver(couponSchema),
        defaultValues: {
            title: '',
            description: '',
            code: '',
            discountType: undefined,
            discountValue: '',
            terms: '',
        },
    });

    async function onSubmit(data: CouponFormData) {
        if (!user || !businessId) {
            toast({ title: 'Error', description: 'No se pudo verificar la autenticación o el negocio.', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        try {
            const couponData: any = {
                ...data,
                businessId: businessId,
                createdBy: user.uid,
                createdAt: serverTimestamp(),
                status: 'active',
            };

            if (data.expiresAt) {
                couponData.expiresAt = Timestamp.fromDate(data.expiresAt);
            }

            await addDoc(collection(db, `businesses/${businessId}/coupons`), couponData);
            
            toast({ title: 'Éxito', description: 'El cupón ha sido publicado.' });
            router.push(`/dashboard/mis-negocios/${businessId}`);
        } catch (error: any) {
            console.error("Error creating coupon: ", error);
            toast({ title: 'Error', description: 'No se pudo crear el cupón.', variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
         <Card className="max-w-3xl mx-auto">
            <CardHeader>
                <CardTitle>Crear Nuevo Cupón</CardTitle>
                <CardDescription>Completa los detalles de tu promoción o descuento.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField control={form.control} name="title" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Título del Cupón</FormLabel>
                                <FormControl><Input placeholder="Ej. 20% de descuento en desayunos" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField control={form.control} name="discountType" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo de Descuento</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un tipo" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="percentage">Porcentaje (%)</SelectItem>
                                            <SelectItem value="fixed">Monto Fijo ($)</SelectItem>
                                            <SelectItem value="other">Otro (Ej. 2x1, regalo)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="discountValue" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Valor del Descuento</FormLabel>
                                    <FormControl><Input placeholder="Ej. 20, 50, '2x1 en bebidas'" {...field} /></FormControl>
                                    <FormDescription className="text-xs">Especifica el valor (p.ej. 20 para 20%)</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>
                        <FormField control={form.control} name="description" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descripción</FormLabel>
                                <FormControl><Textarea placeholder="Describe en qué consiste la promoción, qué productos o servicios incluye." className="min-h-[100px]" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <FormField control={form.control} name="code" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Código del Cupón (Opcional)</FormLabel>
                                <FormControl><Input placeholder="Ej. VERANO2024" {...field} /></FormControl>
                                <FormDescription>El código que los clientes deben mencionar para redimir la oferta.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <FormField control={form.control} name="expiresAt" render={({ field }) => (
                            <FormItem className="flex flex-col">
                                <FormLabel>Fecha de Vencimiento (Opcional)</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button variant={"outline"} className={cn("w-[240px] pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                {field.value ? format(field.value, "PPP") : <span>Elige una fecha</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                    </PopoverContent>
                                </Popover>
                                <FormDescription>El cupón no será visible después de esta fecha. Si no eliges una, no expirará.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <FormField control={form.control} name="terms" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Términos y Condiciones (Opcional)</FormLabel>
                                <FormControl><Textarea placeholder="Ej. No acumulable con otras promociones. Válido de lunes a viernes." {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>

                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Crear Cupón
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}

function CreateCouponPage() {
    const { user, loading: authLoading } = useAuth();
    const params = useParams();
    const businessId = params.id as string;
    const router = useRouter();
    const { toast } = useToast();

    const [verificationState, setVerificationState] = useState<'loading' | 'allowed' | 'denied'>('loading');
    const [planName, setPlanName] = useState('');
    const [postsLeft, setPostsLeft] = useState(0);

    useEffect(() => {
        if (authLoading || !user || !businessId) return;

        async function verifyPlan() {
            try {
                const businessRef = doc(db, 'businesses', businessId);
                const businessSnap = await getDoc(businessRef);
                if (!businessSnap.exists() || businessSnap.data().ownerId !== user.uid) {
                    toast({title: "No autorizado", description: "No tienes permiso para acceder a este negocio.", variant: "destructive"});
                    router.push('/dashboard');
                    return;
                }

                const planId = businessSnap.data().planId as PlanId || 'gratis';
                const plan = PLANES[planId];
                setPlanName(plan.nombre);
                const maxCupones = plan.features.maxCupones;

                if (maxCupones === 0) {
                    setPostsLeft(0);
                    setVerificationState('denied');
                    return;
                }

                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                const couponsQuery = query(
                    collection(db, `businesses/${businessId}/coupons`),
                    where('createdAt', '>=', Timestamp.fromDate(thirtyDaysAgo))
                );

                const querySnapshot = await getDocs(couponsQuery);
                const recentPostsCount = querySnapshot.size;
                
                if (recentPostsCount >= maxCupones) {
                     setPostsLeft(0);
                     setVerificationState('denied');
                } else {
                     setPostsLeft(maxCupones - recentPostsCount);
                     setVerificationState('allowed');
                }

            } catch (error) {
                console.error("Error verifying plan for coupon posting:", error);
                toast({title: "Error de verificación", description: "No se pudo verificar tu plan.", variant: "destructive"});
                setVerificationState('denied');
            }
        }
        
        verifyPlan();

    }, [user, authLoading, businessId, router, toast]);


    if (verificationState === 'loading') {
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Verificando tu plan...</p>
            </div>
        )
    }

    if (verificationState === 'denied') {
        return (
             <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="text-destructive" />
                        <span>Límite de Cupones Alcanzado</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Alert variant="destructive">
                        <AlertTitle>No puedes crear más cupones.</AlertTitle>
                        <AlertDescription>
                            Has alcanzado el límite de publicaciones de tu plan <span className="font-bold">{planName}</span> para el ciclo actual. Para crear más cupones, considera mejorar tu plan.
                        </AlertDescription>
                    </Alert>
                    <div className="mt-6 flex justify-center gap-4">
                         <Button variant="outline" asChild>
                           <Link href={`/dashboard/mis-negocios/${businessId}`}>Volver al Panel</Link>
                         </Button>
                         <Button asChild>
                           <Link href={`/planes?businessId=${businessId}`}>Ver Planes</Link>
                         </Button>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return <CouponForm />;
}

export default CreateCouponPage;
