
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
import { PlusCircle, Trash2, ImageOff } from 'lucide-react';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import Image from 'next/image';
import { useState } from 'react';

function ImagePreview({ url }: { url: string }) {
    const [error, setError] = useState(false);

    if (error || !url || typeof url !== 'string' || (!url.startsWith('http') && !url.startsWith('data:'))) {
        return (
            <div className="w-full h-32 flex flex-col items-center justify-center bg-muted rounded-md text-xs text-muted-foreground p-2 text-center">
                <ImageOff className="h-6 w-6 mb-2" />
                {error ? "No se pudo cargar la imagen" : "URL no válida o vacía"}
            </div>
        );
    }
    return (
        <div className="relative w-full h-32 rounded-md overflow-hidden border bg-muted">
             <Image 
                key={url} // Forzar recarga de componente si la URL cambia
                src={url} 
                alt="Vista previa de imagen" 
                fill 
                style={{ objectFit: 'cover' }} 
                onError={() => setError(true)}
                onLoad={() => setError(false)}
             />
        </div>
    )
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
            {fields.map((field, index) => {
                 const imageUrl = useWatch({ control, name: `galleryImageUrls.${index}.url`});
                 return (
                    <div key={field.id} className="flex items-start gap-4">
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
                            onClick={() => remove(index)}
                            className="mt-1"
                            aria-label={`Quitar imagen ${index + 1}`}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                )
            })}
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
