
'use client';

import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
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
import { CATEGORY_OPTIONS, CATEGORIAS_OAX, getSubcategoryOptions, getSuggestedTagsByCategory } from '@/lib/data/categorias-oax';
import { PLANES, type PlanId } from '@/config/plans';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import { cn } from '@/lib/utils';

export default function Step3({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control, setValue, getValues, watch } = useFormContext<BusinessFormData>();
  const [tagInput, setTagInput] = useState('');

  const planId = (watch('planId') as PlanId) || 'gratis';
  const categoryId = watch('categoryId') || '';
  const subcategories = watch('subcategories') || [];
  const tags = (watch('tags') || []).map((t: string) => t?.toLowerCase?.() ?? t);

  const plan = PLANES[planId];
  const maxSubcategories = plan.limites.maxSubcategorias;
  const maxTags = plan.limites.maxTags;

  const subcategoryOptions = categoryId ? getSubcategoryOptions(categoryId) : [];

  const handleCategoryChange = (slug: string) => {
    setValue('categoryId', slug, { shouldValidate: true });
    // Reset subcategories and prepopulate tags
    setValue('subcategories', [], { shouldValidate: true });
    const suggestedTags = getSuggestedTagsByCategory(slug) || [];
    const next = Array.from(new Set(suggestedTags)).slice(0, maxTags);
    setValue('tags', next, { shouldValidate: true });
    
    // Suggest calendar mode
    const categoryData = CATEGORIAS_OAX.find(c => c.slug === slug);
    if (categoryData?.recommendedCalendarMode) {
      setValue('calendarSettings.type', categoryData.recommendedCalendarMode);
    }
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
    if (tags.length < maxTags && !tags.includes(tag.toLowerCase())) {
        setValue('tags', [...tags, tag], { shouldValidate: true });
    }
  }

  const suggestedTags = categoryId ? Array.from(new Set(getSuggestedTagsByCategory(categoryId))).filter(t => !tags.includes((t || '').toLowerCase())) : [];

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
      {categoryId && (
         <FormItem>
            <FormLabel>Subcategorías</FormLabel>
            <FormDescription>
                Selecciona hasta {maxSubcategories} subcategorías. Has seleccionado {subcategories.length}.
            </FormDescription>
            { subcategoryOptions.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-2">
                    {subcategoryOptions.map((opt) => (
                    <FormField
                        key={opt.value}
                        control={control}
                        name="subcategories"
                        render={({ field }) => {
                        const isChecked = field.value?.includes(opt.value)
                        const isDisabled = !isChecked && subcategories.length >= maxSubcategories
                        return (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                            <FormControl>
                                <Checkbox
                                checked={isChecked}
                                disabled={isDisabled}
                                onCheckedChange={(checked) => {
                                    const currentValue = getValues("subcategories") || [];
                                    const nextValue = checked
                                    ? [...currentValue, opt.value]
                                    : currentValue.filter(
                                        (value) => value !== opt.value
                                        );
                                    if(nextValue.length > maxSubcategories) return;
                                    setValue("subcategories", nextValue);
                                }}
                                />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer">
                                {opt.label}
                            </FormLabel>
                            </FormItem>
                        );
                        }}
                    />
                    ))}
                </div>
            ) : (
                <p className="text-sm text-muted-foreground pt-2">Esta categoría no tiene subcategorías definidas.</p>
            )}
            <FormMessage />
        </FormItem>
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
              {getValues('tags')?.map((tag: string) => (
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
    {categoryId && suggestedTags.length > 0 && (
        <div>
            <FormLabel className="text-xs text-muted-foreground">Sugerencias de etiquetas</FormLabel>
            <div className="flex flex-wrap gap-2 pt-2">
                {suggestedTags.map(tag => {
                    const isAdded = tags.includes(tag.toLowerCase());
                    const isDisabled = isAdded || tags.length >= maxTags;
                    return (
                        <Button 
                            key={tag}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addSuggestedTag(tag)}
                            disabled={isDisabled}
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
