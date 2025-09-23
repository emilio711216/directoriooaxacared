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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter,
} from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { CalendarIcon, Loader2, Info, Percent, Tally1 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { couponSchema, type CouponFormData } from '@/schemas/coupon.schema';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { useState, useEffect } from 'react';
import { doc, getDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';


async function createCouponAction(businessId: string, userId: string, businessName: string, data: CouponFormData): Promise<{ success: boolean; error?: string }> {
    'use server';
    try {
        const couponData = {
            businessId: businessId,
            businessName: businessName,
            createdBy: userId,
            createdAt: serverTimestamp(),
            status: 'active', // active, suspended
            
            title: data.title,
            description: data.description,
            code: data.code || null,
            validUntil: data.validUntil,

            discountType: data.discountType,
            discountValue: data.discountValue,
            
            isLimited: data.isLimited,
            quantity: data.isLimited ? data.quantity : null,
            claimed: 0,
        };

        const couponRef = collection(db, 'businesses', businessId, 'coupons');
        await addDoc(couponRef, couponData);
        
        return { success: true };

    } catch (error: any) {
        console.error('Error creating coupon via action:', error);
        return { success: false, error: error.message || 'Error desconocido' };
    }
}


export default function CreateCouponPage() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const businessId = params.id as string;

  const [businessName, setBusinessName] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOwner, setIsOwner] = useState<boolean | null>(null);
  
  const form = useForm<CouponFormData>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      title: '',
      description: '',
      discountType: 'percentage',
      discountValue: 10,
      code: '',
      validUntil: new Date(),
      isLimited: false,
      quantity: 0,
    },
  });
  
  const isLimited = form.watch('isLimited');
  const discountType = form.watch('discountType');

  useEffect(() => {
    if (!isLimited) {
      form.setValue('quantity', 0);
    }
  }, [isLimited, form]);

  useEffect(() => {
    if (!businessId || !user) return;

    const fetchBusinessInfo = async () => {
        const docRef = doc(db, 'businesses', businessId);
        const docSnap = await getDoc(docRef);
        if(docSnap.exists()){
            const businessData = docSnap.data();
            
            if (businessData.ownerId !== user.uid) {
                toast({ title: 'Acceso Denegado', description: 'No tienes permiso para crear cupones para este negocio.', variant: 'destructive' });
                setIsOwner(false);
                router.push('/dashboard/mis-negocios');
                return;
            }

            setIsOwner(true);
            setBusinessName(businessData.businessName);
        } else {
             toast({ title: 'Error', description: 'Negocio no encontrado.', variant: 'destructive' });
             router.push('/dashboard/mis-negocios');
        }
    }
    fetchBusinessInfo();
  }, [businessId, user, router, toast]);

  async function onSubmit(data: CouponFormData) {
    if (!user) {
      toast({ title: 'Error', description: 'Debes iniciar sesión para crear un cupón.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
        const result = await createCouponAction(businessId, user.uid, businessName, data);

        if (result.success) {
            toast({
                title: '¡Cupón Creado!',
                description: 'Tu cupón ha sido publicado exitosamente.',
            });
            router.push(`/dashboard/mis-negocios/${businessId}`);
        } else {
             throw new Error(result.error || 'Ocurrió un error desconocido.');
        }

    } catch (error: any) {
      console.error('Error creating coupon:', error);
      let errorMessage = 'Hubo un problema al crear tu cupón.';
      if (error.code === 'permission-denied') {
          errorMessage = 'Error de permisos. Asegúrate de que tus reglas de seguridad de Firestore permitan escribir en la subcolección `coupons`.';
      } else if (error.message) {
          errorMessage = error.message;
      }
      toast({
        title: 'Error al Publicar',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || isOwner === null) {
      return (
        <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-4">Verificando permisos...</span>
        </div>
      )
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
            <CardTitle>Crear Nuevo Cupón</CardTitle>
            <CardDescription>
                Publica una oferta para tu negocio: {businessName || <span className="italic">cargando...</span>}
            </CardDescription>
        </CardHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Título del Cupón</FormLabel>
                            <FormControl>
                                <Input placeholder="Ej. 2x1 en Cafés, Descuento en artesanías" {...field} />
                            </FormControl>
                            <FormDescription>Un título corto y atractivo.</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Descripción y Condiciones</FormLabel>
                            <FormControl>
                                <Textarea
                                placeholder="Describe la oferta. Menciona cualquier condición, como 'Válido solo en consumo en el local'."
                                className="min-h-[100px]"
                                {...field}
                                />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <FormField
                          control={form.control}
                          name="discountType"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>Tipo de Descuento</FormLabel>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                  className="flex flex-col space-y-1"
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="percentage" />
                                    </FormControl>
                                    <FormLabel className="font-normal flex items-center gap-2">
                                        <Percent className="h-4 w-4" /> Porcentaje
                                    </FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="fixed" />
                                    </FormControl>
                                    <FormLabel className="font-normal flex items-center gap-2">
                                        <Tally1 className="h-4 w-4" /> Cantidad Fija (MXN)
                                    </FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                         <FormField
                            control={form.control}
                            name="discountValue"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Valor del Descuento</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <Input type="number" placeholder="Ej. 15" {...field} className="pl-8"/>
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                            {discountType === 'percentage' ? '%' : '$'}
                                        </span>
                                    </div>
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    
                    <FormField
                        control={form.control}
                        name="code"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Código de Descuento (Opcional)</FormLabel>
                            <FormControl>
                                <Input placeholder="Ej. VERANO2024" {...field} value={field.value || ''} />
                            </FormControl>
                            <FormDescription>
                                Si tu oferta requiere un código, escríbelo aquí. Se mostrará a los usuarios.
                            </FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <FormField
                            control={form.control}
                            name="validUntil"
                            render={({ field }) => (
                                <FormItem className="flex flex-col justify-end">
                                <FormLabel>Válido Hasta</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button
                                        variant={'outline'}
                                        className={cn(
                                            'pl-3 text-left font-normal',
                                            !field.value && 'text-muted-foreground'
                                        )}
                                        >
                                        {field.value ? (
                                            format(field.value, 'PPP', { locale: es })
                                        ) : (
                                            <span>Elige una fecha</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                                        initialFocus
                                    />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div>
                            <FormField
                                control={form.control}
                                name="isLimited"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 h-full">
                                    <FormControl>
                                        <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                        id="isLimited"
                                        />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                        <FormLabel htmlFor="isLimited">
                                            Es de cantidad limitada
                                        </FormLabel>
                                        <FormDescription>
                                            Marca si solo hay un número finito de cupones.
                                        </FormDescription>
                                    </div>
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                    
                    {isLimited && (
                         <FormField
                            control={form.control}
                            name="quantity"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Cantidad de Cupones Disponibles</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="100" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </CardContent>
                <CardFooter className="flex justify-end gap-4">
                    <Button type="button" variant="outline" asChild>
                        <Link href={`/dashboard/mis-negocios/${businessId}`}>Cancelar</Link>
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {loading ? 'Publicando...' : 'Publicar Cupón'}
                    </Button>
                </CardFooter>
            </form>
        </Form>
    </Card>
  );
}
