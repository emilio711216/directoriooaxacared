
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
import { Checkbox } from '@/components/ui/checkbox';
import { X, PlusCircle } from 'lucide-react';
import { CATEGORY_OPTIONS, getSubcategoryOptions, getSuggestedTagsByCategory } from '@/lib/data/categorias-oax';
import { PLANES } from '@/config/plans';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import { cn } from '@/lib/utils';

export default function Step3({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control, setValue, getValues, watch } = useFormContext<BusinessFormData>();
  const [tagInput, setTagInput] = useState('');

  const planId = watch('planId');
  const categoryId = watch('categoryId');
  const subcategories = watch('subcategories') || [];
  const tags = watch('tags') || [];

  const plan = PLANES[planId];
  const maxSubcategories = plan.limites.maxSubcategorias;
  const maxTags = plan.limites.maxTags;

  const subcategoryOptions = getSubcategoryOptions(categoryId);

  const handleCategoryChange = (slug: string) => {
    setValue('categoryId', slug, { shouldValidate: true });
    // Reset subcategories and prepopulate tags
    setValue('subcategories', [], { shouldValidate: true });
    const suggestedTags = getSuggestedTagsByCategory(slug);
    setValue('tags', suggestedTags.slice(0, maxTags), { shouldValidate: true });
  };
  
  const handleAddTag = () => {
    if (tagInput.trim() !== '' && tags.length < maxTags) {
      const newTags = [...tags, tagInput.trim().toLowerCase()];
      setValue('tags', newTags, { shouldValidate: true });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = tags.filter((tag) => tag !== tagToRemove);
    setValue('tags', newTags, { shouldValidate: true });
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const addSuggestedTag = (tag: string) => {
    if (tags.length < maxTags && !tags.includes(tag)) {
        setValue('tags', [...tags, tag], { shouldValidate: true });
    }
  }

  const suggestedTags = categoryId ? getSuggestedTagsByCategory(categoryId) : [];

  return (
    <div className="space-y-8">
      {/* CATEGORY */}
      <FormField
        control={control}
        name="categoryId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Categoría Principal</FormLabel>
            <Select onValueChange={handleCategoryChange} value={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona la categoría principal" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {CATEGORY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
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

      {/* SUBCATEGORIES */}
      {categoryId && subcategoryOptions.length > 0 && (
        <FormField
            control={control}
            name="subcategories"
            render={() => (
                <FormItem>
                    <FormLabel>Subcategorías</FormLabel>
                    <FormDescription>
                        Selecciona hasta {maxSubcategories} subcategorías. Has seleccionado {subcategories.length}.
                    </FormDescription>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-2">
                        {subcategoryOptions.map((opt) => (
                        <FormField
                            key={opt.slug}
                            control={control}
                            name="subcategories"
                            render={({ field }) => {
                            const isChecked = field.value?.includes(opt.slug)
                            const isDisabled = !isChecked && field.value?.length >= maxSubcategories
                            return (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl>
                                    <Checkbox
                                    checked={isChecked}
                                    disabled={isDisabled}
                                    onCheckedChange={(checked) => {
                                        const currentValue = getValues("subcategories") || [];
                                        return checked
                                        ? setValue("subcategories", [...currentValue, opt.slug])
                                        : setValue(
                                            "subcategories",
                                            currentValue.filter(
                                                (value) => value !== opt.slug
                                            )
                                            );
                                    }}
                                    />
                                </FormControl>
                                <FormLabel className="font-normal cursor-pointer">
                                    {opt.nombre}
                                </FormLabel>
                                </FormItem>
                            );
                            }}
                        />
                        ))}
                    </div>
                    <FormMessage />
                </FormItem>
            )}
        />
      )}

      {/* TAGS */}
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
                disabled={tags.length >= maxTags}
              />
              <Button
                type="button"
                onClick={handleAddTag}
                disabled={tags.length >= maxTags}
              >
                Añadir
              </Button>
            </div>
            <FormDescription>
              Añade etiquetas para mejorar la visibilidad. 
              <span className={ cn(tags.length >= maxTags && 'font-bold text-destructive') }>
                {' '}Has usado {tags.length} de {maxTags} etiquetas (Plan {plan.nombre}).
              </span>
            </FormDescription>
             <div className="flex flex-wrap gap-2 pt-2">
              {tags.map((tag) => (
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

    {/* SUGGESTED TAGS */}
    {suggestedTags.length > 0 && (
        <div>
            <FormLabel className="text-xs text-muted-foreground">Sugerencias de etiquetas</FormLabel>
            <div className="flex flex-wrap gap-2 pt-2">
                {suggestedTags.map(tag => {
                    const isAdded = tags.includes(tag);
                    return (
                        <Button 
                            key={tag}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addSuggestedTag(tag)}
                            disabled={isAdded || tags.length >= maxTags}
                            className="h-auto py-1 px-3"
                        >
                            <PlusCircle className={cn("mr-2 h-3 w-3", isAdded && "text-green-500")} />
                            {tag}
                        </Button>
                    )
                })}
            </div>
        </div>
    )}

    </div>
  );
}
