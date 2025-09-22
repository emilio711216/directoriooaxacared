
'use client';

import { useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import { PLANES } from '@/config/plans';
import { regions, municipalities } from '@/lib/data';
import { CATEGORIAS_OAX } from '@/lib/data/categorias-oax';

function ReviewSection({ title, stepIndex, onEdit, children }: { title: string, stepIndex: number, onEdit: (step: number) => void, children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <Button variant="link" type="button" onClick={() => onEdit(stepIndex)}>Editar</Button>
      </div>
      <div className="mt-2 space-y-2 text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

export default function Step8({ goToStep }: { goToStep: (step: number) => void }) {
  const { getValues } = useFormContext<BusinessFormData>();
  const formData = getValues();

  const getLabel = (value: string, list: { id?: string, slug?: string, name: string }[], key: 'id' | 'slug' = 'id') => {
    if (!value) return 'No especificado';
    return list.find(item => item[key] === value)?.name || value;
  };
  
  const selectedPlan = formData.planId ? PLANES[formData.planId] : PLANES['gratis'];
  const categoryLabel = getLabel(formData.categoryId || '', CATEGORIAS_OAX, 'slug');
  const regionLabel = getLabel(formData.region || '', regions);
  const municipalityLabel = getLabel(formData.municipality || '', municipalities);
  
  const selectedCategoryData = CATEGORIAS_OAX.find(c => c.slug === formData.categoryId);
  const subcategoryLabels = formData.subcategories?.map(subSlug => {
      return selectedCategoryData?.subcategorias.find(s => s.slug === subSlug)?.nombre || subSlug;
  }).join(', ') || 'Ninguna';

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Revisa la información de tu negocio</CardTitle>
           <CardDescription>Asegúrate de que todos los datos sean correctos antes de finalizar. Si todo está bien, pulsa "Siguiente".</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <ReviewSection title="Plan Seleccionado" stepIndex={0} onEdit={goToStep}>
            <p><strong>Plan:</strong> {selectedPlan.nombre}</p>
            {formData.planId === 'trueque' && (
              <div className="mt-2 p-3 rounded-md border bg-muted/50">
                <p><strong>Intercambio ofrecido:</strong> {formData.truequeType === 'producto' ? 'Producto' : 'Servicio'}</p>
                <p className="pl-4">{formData.truequeDescription || 'No especificado'}</p>
              </div>
            )}
          </ReviewSection>

          <Separator />

          <ReviewSection title="Información Básica" stepIndex={1} onEdit={goToStep}>
            <p><strong>Nombre:</strong> {formData.businessName || 'No especificado'}</p>
            <p><strong>Descripción:</strong> {formData.description || 'No especificada'}</p>
          </ReviewSection>

          <Separator />

          <ReviewSection title="Categorización" stepIndex={2} onEdit={goToStep}>
            <p><strong>Categoría:</strong> {categoryLabel}</p>
            <p><strong>Subcategorías:</strong> {subcategoryLabels}</p>
            <p><strong>Etiquetas:</strong> {formData.tags?.join(', ') || 'Ninguna'}</p>
          </ReviewSection>

          <Separator />

          <ReviewSection title="Ubicación" stepIndex={3} onEdit={goToStep}>
            <p><strong>Región:</strong> {regionLabel}</p>
            <p><strong>Municipio:</strong> {municipalityLabel}</p>
            <p><strong>Dirección:</strong> {formData.address || 'No especificada'}</p>
            <p><strong>Coordenadas:</strong> Lat: {formData.latitude?.toFixed(4) || 'N/A'}, Lon: {formData.longitude?.toFixed(4) || 'N/A'}</p>
          </ReviewSection>
          
          <Separator />
          
          <ReviewSection title="Horarios" stepIndex={4} onEdit={goToStep}>
             {formData.hours?.map(h => (
                <p key={h.day}><strong>{h.day}:</strong> {h.isOpen ? `${h.open || 'N/A'} - ${h.close || 'N/A'}` : 'Cerrado'}</p>
             ))}
          </ReviewSection>

          <Separator />

          <ReviewSection title="Servicios y Métodos de Pago" stepIndex={6} onEdit={goToStep}>
             <p><strong>Servicios:</strong> {formData.services?.join(', ') || 'Ninguno'}</p>
             <p><strong>Métodos de Pago:</strong> {formData.paymentMethods?.join(', ') || 'Ninguno'}</p>
          </ReviewSection>
        </CardContent>
      </Card>
    </div>
  );
}
