
'use client';

import { useFormContext, useFieldArray } from 'react-hook-form';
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
import { PlusCircle, Trash2 } from 'lucide-react';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import Image from 'next/image';

function ImagePreview({ url }: { url: string }) {
    if (!url || typeof url !== 'string' || (!url.startsWith('http') && !url.startsWith('data:'))) {
        return (
            <div className="w-full h-32 flex items-center justify-center bg-muted rounded-md text-xs text-muted-foreground">
                URL no válida
            </div>
        )
    }
    return (
        <div className="relative w-full h-32 rounded-md overflow-hidden border">
             <Image src={url} alt="Vista previa de imagen" fill style={{ objectFit: 'cover' }} onError={(e) => e.currentTarget.style.display = 'none'}/>
             <div className="absolute inset-0 flex items-center justify-center bg-muted -z-10">
                <span className="text-xs text-muted-foreground">Cargando...</span>
             </div>
        </div>
    )
}

export default function Step6() {
  const { control, watch } = useFormContext<BusinessFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'galleryImageUrls',
  });

  const logoUrl = watch('logoUrl');
  const coverImageUrl = watch('coverImageUrl');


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
                    {logoUrl && <ImagePreview url={logoUrl} />}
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
                    {coverImageUrl && <ImagePreview url={coverImageUrl} />}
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
                    {watch(`galleryImageUrls.${index}.url`) && <ImagePreview url={watch(`galleryImageUrls.${index}.url`)} />}
                </div>

                <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={() => remove(index)}
                    className="mt-1"
                >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Quitar imagen</span>
                </Button>
            </div>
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
