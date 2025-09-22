
'use client';

import { useFormContext, useFieldArray, useWatch } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PlusCircle, Trash2, ImageOff, Loader2, HelpCircle, FileImage } from 'lucide-react';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { PLANES, type PlanId } from '@/config/plans';
import { cn } from '@/lib/utils';

type ImageStatus = 'loading' | 'loaded' | 'error' | 'invalid_url' | 'not_direct_url';

function ImagePreview({ url }: { url: string }) {
    const [status, setStatus] = useState<ImageStatus>('loading');
    const [imgSrc, setImgSrc] = useState(url);

    useEffect(() => {
        if (!url || typeof url !== 'string' || !url.startsWith('http')) {
            setStatus('invalid_url');
            return;
        }

        // Basic check for direct image links
        if (!/\.(jpg|jpeg|png|webp|gif|svg)$/i.test(url.split('?')[0])) {
            setStatus('not_direct_url');
            return;
        }

        setStatus('loading');
        setImgSrc(url);
    }, [url]);

    if (status === 'invalid_url') {
        return (
            <div className="w-full h-32 flex flex-col items-center justify-center bg-muted rounded-md text-xs text-muted-foreground p-2 text-center">
                <FileImage className="h-6 w-6 mb-2" />
                Pega una URL para ver la vista previa
            </div>
        );
    }
     if (status === 'not_direct_url') {
        return (
            <div className="w-full h-32 flex flex-col items-center justify-center bg-yellow-100 dark:bg-yellow-950 text-yellow-900 dark:text-yellow-200 rounded-md text-xs p-2 text-center">
                <HelpCircle className="h-6 w-6 mb-2" />
                La URL no parece ser un enlace de imagen directo. Asegúrate de que termine en .jpg, .png, etc.
            </div>
        );
    }
    
    return (
        <div className="relative w-full h-32 rounded-md overflow-hidden border bg-muted">
            {status === 'loading' && (
                 <div className="w-full h-full flex flex-col items-center justify-center text-xs text-muted-foreground">
                    <Loader2 className="h-6 w-6 mb-2 animate-spin" />
                    Cargando...
                </div>
            )}
             {status === 'error' && (
                 <div className="w-full h-full flex flex-col items-center justify-center text-xs text-destructive-foreground bg-destructive/90 p-2 text-center">
                    <ImageOff className="h-6 w-6 mb-2" />
                    No se pudo cargar la imagen. Revisa que la URL sea correcta y pública.
                </div>
            )}
             <Image 
                key={imgSrc}
                src={imgSrc} 
                alt="Vista previa de imagen" 
                fill 
                style={{ objectFit: 'cover' }} 
                onError={() => setStatus('error')}
                onLoad={() => setStatus('loaded')}
                className={status === 'loaded' ? 'opacity-100' : 'opacity-0'}
             />
        </div>
    )
}

function GalleryImageItem({ index, onRemove }: { index: number; onRemove: (index: number) => void }) {
  const { control } = useFormContext<BusinessFormData>();
  const imageUrl = useWatch({ control, name: `galleryImageUrls.${index}.url` });

  return (
    <div className="flex items-start gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow items-start">
            <FormField
                control={control}
                name={`galleryImageUrls.${index}.url`}
                render={({ field: formField }) => (
                    <FormItem>
                    <FormLabel className="sr-only">URL de Imagen {index + 1}</FormLabel>
                    <FormControl>
                        <Input placeholder={`URL de la imagen ${index + 1}`} {...formField} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <ImagePreview url={imageUrl} />
        </div>

        <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={() => onRemove(index)}
            className="mt-1 flex-shrink-0"
            aria-label={`Quitar imagen ${index + 1}`}
        >
            <Trash2 className="h-4 w-4" />
        </Button>
    </div>
  );
}


export default function Step6() {
  const { control } = useFormContext<BusinessFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'galleryImageUrls',
  });

  const planId = useWatch({ control, name: 'planId' }) as PlanId | 'gratis';
  const plan = PLANES[planId];
  const maxGalleryImages = plan.limites.maxGallery;
  const hasLogo = plan.features.maxImagenes > 0;
  const hasCover = plan.features.maxImagenes > 1; // Asumimos que la portada es la 2da imagen

  const logoUrl = useWatch({ control, name: 'logoUrl' });
  const coverImageUrl = useWatch({ control, name: 'coverImageUrl' });


  return (
    <div className="space-y-8">
       <Alert>
          <HelpCircle className="h-4 w-4" />
          <AlertTitle>¿Necesitas ayuda con tus imágenes?</AlertTitle>
          <AlertDescription>
            Si tienes problemas para obtener las URLs, puedes enviarnos tus imágenes por WhatsApp y nosotros las subimos por ti. Este es un servicio con costo adicional. ¡Contáctanos para más detalles!
          </AlertDescription>
        </Alert>

       <Card>
        <CardHeader>
          <CardTitle>Imágenes Principales</CardTitle>
          <CardDescription>
            Añade el logo y una imagen de portada para tu negocio. Pega la URL de una imagen que ya esté en internet (debe terminar en .jpg, .png, etc.).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Logo URL */}
                <div className={cn("space-y-2", !hasLogo && "opacity-50")}>
                    <FormField
                        control={control}
                        name="logoUrl"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>URL del Logo { !hasLogo && `(No incluido en plan ${plan.nombre})` }</FormLabel>
                            <FormControl>
                            <Input placeholder="https://ejemplo.com/logo.png" {...field} disabled={!hasLogo} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                     {hasLogo && <ImagePreview url={logoUrl} />}
                </div>

                {/* Cover Image URL */}
                 <div className={cn("space-y-2", !hasCover && "opacity-50")}>
                    <FormField
                        control={control}
                        name="coverImageUrl"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>URL de Imagen de Portada { !hasCover && `(No incluido en plan ${plan.nombre})` }</FormLabel>
                            <FormControl>
                            <Input placeholder="https://ejemplo.com/portada.jpg" {...field} disabled={!hasCover} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    {hasCover && <ImagePreview url={coverImageUrl} />}
                </div>
            </div>
        </CardContent>
       </Card>

      {maxGalleryImages > 0 && (
         <Card>
            <CardHeader>
            <CardTitle>Galería de Imágenes</CardTitle>
            <CardDescription>
                Tu plan <strong className="text-primary">{plan.nombre}</strong> te permite añadir hasta <strong className="text-primary">{maxGalleryImages}</strong> imágenes en tu galería para mostrar tu negocio, productos o servicios.
            </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {fields.map((field, index) => (
                <GalleryImageItem key={field.id} index={index} onRemove={remove} />
                ))}
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ url: '' })}
                    disabled={fields.length >= maxGalleryImages}
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Añadir Imagen a la Galería ({fields.length}/{maxGalleryImages})
                </Button>
            </CardContent>
         </Card>
      )}
    </div>
  );
}
