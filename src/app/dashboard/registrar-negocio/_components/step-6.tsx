
'use client';

import { useState } from 'react';
import { useFormContext, useFieldArray, useWatch } from 'react-hook-form';
import Image from 'next/image';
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
import { Card, CardContent } from '@/components/ui/card';
import { UploadCloud, X } from 'lucide-react';
import { PLANES } from '@/config/plans';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';

function ImagePreview({ file }: { file: File }) {
  const [preview, setPreview] = useState<string | null>(null);
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => {
    setPreview(reader.result as string);
  };
  return preview ? (
    <Image
      src={preview}
      alt="Vista previa"
      fill
      className="object-cover rounded-md"
    />
  ) : null;
}

export default function Step6() {
  const { control, setValue, getValues, watch } = useFormContext<BusinessFormData>();

  const planId = useWatch({ control, name: 'planId' });
  const plan = PLANES[planId];
  const maxGalleryImages = plan.maxGallery;
  
  const logoFile = watch('logo');
  const coverPhotoFile = watch('coverPhoto');
  const galleryFiles = watch('gallery');

  const handleGalleryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const currentFiles = getValues('gallery') || [];
      const totalFiles = currentFiles.length + files.length;
      if (totalFiles > maxGalleryImages) {
        alert(`No puedes subir más de ${maxGalleryImages} imágenes con el plan ${plan.label}.`);
        return;
      }
      setValue('gallery', [...currentFiles, ...Array.from(files)]);
    }
  };

  const removeGalleryImage = (index: number) => {
    const currentFiles = getValues('gallery') || [];
    const newFiles = currentFiles.filter((_, i) => i !== index);
    setValue('gallery', newFiles);
  };

  return (
    <div className="space-y-8">
      {/* Logo */}
      <FormField
        control={control}
        name="logo"
        render={({ field: { onChange, ...fieldProps } }) => (
          <FormItem>
            <FormLabel>Logo del Negocio</FormLabel>
            <Card className="border-2 border-dashed">
              <CardContent className="p-6">
                <div className="flex flex-col items-center justify-center gap-4 text-center">
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-muted">
                    {logoFile ? <ImagePreview file={logoFile} /> : <UploadCloud className="h-10 w-10 text-muted-foreground" />}
                  </div>
                  <FormDescription>
                    Arrastra y suelta o haz clic para subir. <br/>
                    (Recomendado: 512x512px, PNG, JPG)
                  </FormDescription>
                  <FormControl>
                    <Input 
                      {...fieldProps}
                      type="file"
                      className="sr-only" 
                      accept="image/png, image/jpeg, image/webp"
                      onChange={(e) => onChange(e.target.files?.[0] || null)}
                    />
                  </FormControl>
                </div>
              </CardContent>
            </Card>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Cover Photo */}
      <FormField
        control={control}
        name="coverPhoto"
        render={({ field: { onChange, ...fieldProps } }) => (
          <FormItem>
            <FormLabel>Foto de Portada</FormLabel>
             <Card className="border-2 border-dashed">
                <CardContent className="p-6">
                    <div className="flex flex-col items-center justify-center gap-4 text-center">
                        <div className="relative flex h-32 w-full items-center justify-center rounded-md bg-muted">
                            {coverPhotoFile ? <ImagePreview file={coverPhotoFile} /> : <UploadCloud className="h-10 w-10 text-muted-foreground" />}
                        </div>
                        <FormDescription>
                            Esta será la imagen principal en tu perfil. <br/>
                            (Recomendado: 1200x400px, PNG, JPG, WEBP)
                        </FormDescription>
                         <FormControl>
                            <Input 
                                {...fieldProps}
                                type="file"
                                className="sr-only" 
                                accept="image/png, image/jpeg, image/webp"
                                onChange={(e) => onChange(e.target.files?.[0] || null)}
                            />
                        </FormControl>
                    </div>
                </CardContent>
             </Card>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Gallery */}
      <FormItem>
        <FormLabel>Galería de Imágenes</FormLabel>
        <FormDescription>
          Tu plan <span className="font-semibold">{plan.label}</span> te permite subir hasta <span className="font-semibold">{maxGalleryImages}</span> imágenes.
          <span className="block">{galleryFiles?.length || 0} de {maxGalleryImages} subidas.</span>
        </FormDescription>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {galleryFiles?.map((file, index) => (
                <Card key={index} className="relative aspect-square group">
                    <ImagePreview file={file} />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            onClick={() => removeGalleryImage(index)}
                        >
                            <X className="h-4 w-4" />
                            <span className="sr-only">Quitar imagen</span>
                        </Button>
                    </div>
                </Card>
            ))}
             {(galleryFiles?.length || 0) < maxGalleryImages && (
                <Card className="border-2 border-dashed aspect-square">
                    <CardContent className="p-0 h-full">
                         <label className="flex flex-col items-center justify-center gap-2 text-center h-full cursor-pointer text-muted-foreground hover:text-foreground">
                            <UploadCloud className="h-8 w-8" />
                            <span>Añadir imágenes</span>
                             <FormControl>
                                <Input 
                                    type="file"
                                    className="sr-only" 
                                    accept="image/png, image/jpeg, image/webp"
                                    multiple
                                    onChange={handleGalleryChange}
                                    disabled={(galleryFiles?.length || 0) >= maxGalleryImages}
                                />
                            </FormControl>
                        </label>
                    </CardContent>
                </Card>
            )}
        </div>
        <FormMessage />
      </FormItem>

    </div>
  );
}
