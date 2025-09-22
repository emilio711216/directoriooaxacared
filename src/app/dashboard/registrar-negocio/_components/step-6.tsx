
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
import { PlusCircle, Trash2, ImageOff, Loader2 } from 'lucide-react';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import Image from 'next/image';
import { useState, useEffect } from 'react';

function ImagePreview({ url }: { url: string }) {
    const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
    const [imgSrc, setImgSrc] = useState(url);

    useEffect(() => {
        setStatus('loading');
        setImgSrc(url);
    }, [url]);

    if (!url || typeof url !== 'string' || (!url.startsWith('http') && !url.startsWith('data:'))) {
        return (
            <div className="w-full h-32 flex flex-col items-center justify-center bg-muted rounded-md text-xs text-muted-foreground p-2 text-center">
                <ImageOff className="h-6 w-6 mb-2" />
                URL no válida o vacía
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
                 <div className="w-full h-full flex flex-col items-center justify-center text-xs text-destructive-foreground bg-destructive p-2 text-center">
                    <ImageOff className="h-6 w-6 mb-2" />
                    No se pudo cargar la imagen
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

  const logoUrl = useWatch({ control, name: 'logoUrl' });
  const coverImageUrl = useWatch({ control, name: 'coverImageUrl' });


  return (
    <div className="space-y-8">
       <Card>
        <CardHeader>
          <CardTitle>Imágenes Principales</CardTitle>
          <CardDescription>
            Añade el logo y una imagen de portada para tu negocio. Pega la URL de una imagen ya subida a internet.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Logo URL */}
                <div className="space-y-2">
                    <FormField
                        control={control}
                        name="logoUrl"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>URL del Logo</FormLabel>
                            <FormControl>
                            <Input placeholder="https://ejemplo.com/logo.png" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <ImagePreview url={logoUrl} />
                </div>

                {/* Cover Image URL */}
                 <div className="space-y-2">
                    <FormField
                        control={control}
                        name="coverImageUrl"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>URL de Imagen de Portada</FormLabel>
                            <FormControl>
                            <Input placeholder="https://ejemplo.com/portada.jpg" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <ImagePreview url={coverImageUrl} />
                </div>
            </div>
        </CardContent>
       </Card>

      <Card>
         <CardHeader>
          <CardTitle>Galería de Imágenes</CardTitle>
          <CardDescription>
            Añade hasta 5 imágenes para mostrar tu negocio, productos o servicios.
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
                disabled={fields.length >= 5}
            >
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir Imagen a la Galería
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
