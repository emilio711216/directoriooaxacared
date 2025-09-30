
'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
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
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';

const heroImageSchema = z.object({
  url: z.string().optional().or(z.literal('')),
  alt: z.string().optional(),
  link: z.string().url('El enlace no es válido.').optional().or(z.literal('')),
}).superRefine((data, ctx) => {
    if (data.url && data.url.trim() !== '') {
        const urlValidation = z.string().url('La URL de la imagen no es válida.').safeParse(data.url);
        if(!urlValidation.success) {
             ctx.addIssue({
                path: ['url'],
                message: 'La URL de la imagen no es válida.',
                code: z.ZodIssueCode.custom,
            });
        }

        if (!data.alt || data.alt.trim() === '') {
            ctx.addIssue({
                path: ['alt'],
                message: 'El texto alternativo es obligatorio si hay una URL.',
                code: z.ZodIssueCode.custom,
            });
        }
    }
});


const siteSettingsSchema = z.object({
  logoUrl: z.string().url('La URL del logo no es válida.').optional().or(z.literal('')),
  heroImages: z.array(heroImageSchema),
});


type SiteSettingsFormData = z.infer<typeof siteSettingsSchema>;

function SiteSettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [initialData, setInitialData] = useState<SiteSettingsFormData | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const methods = useForm<SiteSettingsFormData>({
    resolver: zodResolver(siteSettingsSchema),
    defaultValues: {
      logoUrl: '',
      heroImages: [{ url: '', alt: '', link: '' }],
    },
  });

  const { control, handleSubmit, reset } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'heroImages',
  });

  useEffect(() => {
    async function fetchSettings() {
      if (!user) return;
      setPageLoading(true);
      try {
        const idToken = await user.getIdToken(true); // Forzar renovación
        const response = await fetch('/api/admin/site-settings', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (response.ok) {
          const data = await response.json();
          // Asegurarse de que heroImages siempre sea un array, incluso si está vacío en la BD
          const sanitizedData = {
              ...data,
              heroImages: Array.isArray(data.heroImages) && data.heroImages.length > 0 ? data.heroImages : [{ url: '', alt: '', link: '' }]
          };
          setInitialData(sanitizedData);
          reset(sanitizedData);
        }
      } catch (error) {
        toast({ title: 'Error', description: 'No se pudo cargar la configuración.', variant: 'destructive' });
      } finally {
        setPageLoading(false);
      }
    }
    if (user) {
        fetchSettings();
    }
  }, [user, reset, toast]);

  const onSubmit = async (data: SiteSettingsFormData) => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      const idToken = await user.getIdToken(true); // Forzar renovación
      
      // Filtrar imágenes del carrusel que están completamente vacías
      const cleanedData = {
        ...data,
        heroImages: data.heroImages.filter(image => image.url && image.url.trim() !== ''),
      };

      const response = await fetch('/api/admin/site-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(cleanedData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al guardar la configuración');
      }

      toast({ title: '¡Éxito!', description: 'La configuración del sitio ha sido guardada.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || pageLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <FormProvider {...methods}>
      <Form {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Configuración del Sitio</CardTitle>
              <CardDescription>Gestiona el logo y las imágenes del carrusel principal.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={control}
                name="logoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL del Logo</FormLabel>
                    <FormControl>
                      <Input placeholder="https://ejemplo.com/logo.svg" {...field} />
                    </FormControl>
                    <FormDescription>Si se deja vacío, se usará el logo por defecto.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Imágenes del Carrusel Principal</CardTitle>
              <CardDescription>Añade o edita las imágenes para el carrusel de la página de inicio.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="space-y-4 rounded-lg border p-4">
                    <div className="flex justify-between items-center">
                        <h4 className="font-medium">Imagen {index + 1}</h4>
                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>

                  <FormField
                    control={control}
                    name={`heroImages.${index}.url`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>URL de la Imagen</FormLabel>
                        <FormControl>
                          <Input placeholder="https://ejemplo.com/hero-1.jpg" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name={`heroImages.${index}.alt`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Texto Alternativo (para accesibilidad)</FormLabel>
                        <FormControl>
                          <Input placeholder="Descripción de la imagen" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={control}
                    name={`heroImages.${index}.link`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Enlace (Opcional)</FormLabel>
                        <FormControl>
                          <Input placeholder="https://ejemplo.com/enlace-publicidad" {...field} />
                        </FormControl>
                        <FormDescription>Si se define, la imagen será un enlace a esta URL.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => append({ url: '', alt: '', link: '' })}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir Imagen
              </Button>
            </CardContent>
          </Card>
          
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar Configuración
            </Button>
          </div>
        </form>
      </Form>
    </FormProvider>
  );
}

export default SiteSettingsPage;
