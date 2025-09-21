
'use client';

import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { categories } from '@/lib/data';
import { PLANES } from '@/config/plans';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';

export default function Step3({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control, setValue, getValues } = useFormContext<BusinessFormData>();
  const [tagInput, setTagInput] = useState('');

  const planId = useWatch({ control, name: 'planId' });
  const tags = useWatch({ control, name: 'tags' });
  const plan = PLANES[planId];
  const maxTags = plan.maxTags;

  const handleAddTag = () => {
    if (tagInput.trim() !== '' && (tags?.length || 0) < maxTags) {
      const newTags = [...(tags || []), tagInput.trim()];
      setValue('tags', newTags, { shouldValidate: true });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = tags?.filter((tag) => tag !== tagToRemove);
    setValue('tags', newTags, { shouldValidate: true });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <div className="space-y-6">
      <FormField
        control={control}
        name="category"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Categoría Principal</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona la categoría principal de tu negocio" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormDescription>
              Esto ayuda a los clientes a encontrarte en la sección correcta.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Placeholder for Subcategories */}
      <div>
        <FormLabel>Subcategorías (Opcional)</FormLabel>
        <div className="mt-2 text-sm text-muted-foreground">
          (Próximamente podrás seleccionar subcategorías para refinar aún más tu perfil)
        </div>
      </div>

      <FormField
        control={control}
        name="tags"
        render={() => (
          <FormItem>
            <FormLabel>Etiquetas / Palabras Clave</FormLabel>
            <div className="flex gap-2">
              <Input
                placeholder="Ej: mezcal, artesanal, pet-friendly"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={(tags?.length || 0) >= maxTags}
              />
              <Button
                type="button"
                onClick={handleAddTag}
                disabled={(tags?.length || 0) >= maxTags}
              >
                Añadir
              </Button>
            </div>
            <FormDescription>
              Añade etiquetas para mejorar la visibilidad en las búsquedas. Presiona Enter o haz clic en Añadir.
              <br />
              <span className={ (tags?.length || 0) >= maxTags ? 'text-destructive' : ''}>
                {tags?.length || 0} de {maxTags} etiquetas usadas (Plan {plan.label}).
              </span>
            </FormDescription>
            <div className="mt-2 flex flex-wrap gap-2">
              {tags?.map((tag) => (
                <Badge key={tag} variant="secondary" className="pl-3 pr-1 py-1 text-sm">
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-2 rounded-full p-0.5 hover:bg-destructive/20"
                    aria-label={`Quitar etiqueta ${tag}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
             <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
