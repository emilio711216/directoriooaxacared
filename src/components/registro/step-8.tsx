
'use client';

import { useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import { PLANES } from '@/config/plans';
import { regions, municipalities } from '@/lib/data';
import { CATEGORIAS_OAX } from '@/lib/data/categorias-oax';
import { Globe, Phone, MessageSquare, Instagram, Facebook, Twitter, AppWindow, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';


const XIcon = () => (
  <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 7.184L18.901 1.153zm-1.653 19.57h2.608L6.892 2.593H4.032l13.216 18.13z"/>
  </svg>
)
const TikTokIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-3.09.01-6.18.02-9.28.01-1.3-.02-2.6-.04-3.9-.01-.21.11-.42.31-.51.04-.02.08-.02.12-.02z"/>
    </svg>
)
const WhatsappIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52s-.67-.816-.917-1.103c-.247-.287-.494-.248-.67.025-.174.273-.767.917-.94 1.103-.173.186-.347.297-.52.297-.172 0-.346-.05-.494-.05-1.017.025-1.875.223-2.525.867-1.125 1.125-1.625 2.7-1.625 4.35 0 2.012 1.05 3.738 2.4 5.187 1.52 1.6 3.46 2.65 5.75 3.25.61.15 1.16.223 1.65.223.67 0 1.25-.125 1.65-.25.51-.15 1.48-.625 1.8-1.25s.625-1.25.7-1.5c.075-.25.075-.475.025-.625-.05-.15-.175-.25-.375-.4z"/>
    </svg>
)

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

function ReviewItem({ icon, label, value }: { icon: React.ReactNode, label: string, value?: string | null }) {
    if (!value) return null;
    return (
        <div className="flex items-center gap-2">
            <div className="w-5">{icon}</div>
            <span className="font-medium">{label}:</span>
            <span>{value}</span>
        </div>
    )
}

export default function Step8({ goToStep }: { goToStep: (step: number) => void }) {
  const { getValues } = useFormContext<BusinessFormData>();
  const formData = getValues();

  const getLabel = (value: string, list: { id?: string, slug?: string, name: string }[], key: 'id' | 'slug' = 'id') => {
    if (!value) return 'No especificado';
    return list.find(item => item[key] === value)?.name || value;
  };
  
  const selectedPlan = formData.planId ? PLANES[formData.planId] : PLANES['gratis'];
  const categoryLabel = getLabel(formData.categories?.[0] || '', CATEGORIAS_OAX, 'slug');
  const regionLabel = getLabel(formData.location?.region || '', regions);
  const municipalityLabel = getLabel(formData.location?.municipality || '', municipalities);
  
  const selectedCategoryData = CATEGORIAS_OAX.find(c => c.slug === formData.categories?.[0]);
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

          <ReviewSection title="Información Básica y Contacto" stepIndex={1} onEdit={goToStep}>
            <p><strong>Nombre:</strong> {formData.name || 'No especificado'}</p>
            <p><strong>Descripción:</strong> {formData.description || 'No especificada'}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-4">
                <ReviewItem icon={<Phone />} label="Teléfono" value={formData.contact.phone} />
                <ReviewItem icon={<Globe />} label="Sitio Web" value={formData.contact.website} />
                <ReviewItem icon={<WhatsappIcon />} label="WhatsApp" value={formData.contact.whatsapp} />
                <ReviewItem icon={<MessageSquare />} label="Telegram" value={formData.contact.telegram} />
                <ReviewItem icon={<Facebook />} label="Facebook" value={formData.contact.facebook} />
                <ReviewItem icon={<Instagram />} label="Instagram" value={formData.contact.instagram} />
                <ReviewItem icon={<XIcon />} label="X" value={formData.contact.x} />
                <ReviewItem icon={<TikTokIcon />} label="TikTok" value={formData.contact.tiktok} />
            </div>
          </ReviewSection>

          <Separator />

          <ReviewSection title="Categorización" stepIndex={2} onEdit={goToStep}>
            <p><strong>Categoría:</strong> {categoryLabel}</p>
            <p><strong>Subcategorías:</strong> {subcategoryLabels}</p>
            <p><strong>Etiquetas:</strong> {formData.tags?.join(', ') || 'Ninguna'}</p>
          </ReviewSection>

          <Separator />

          <ReviewSection title="Ubicación" stepIndex={4} onEdit={goToStep}>
            <p><strong>Región:</strong> {regionLabel}</p>
            <p><strong>Municipio:</strong> {municipalityLabel}</p>
            <p><strong>Dirección:</strong> {formData.location?.address || 'No especificada'}</p>
            <p><strong>Coordenadas:</strong> Lat: {formData.location?.lat?.toFixed(4) || 'N/A'}, Lon: {formData.location?.lng?.toFixed(4) || 'N/A'}</p>
          </ReviewSection>
          
          <Separator />
          
          <ReviewSection title="Horarios" stepIndex={5} onEdit={goToStep}>
             {formData.schedule?.map(h => (
                <p key={h.day}><strong>{h.day}:</strong> {h.isOpen ? `${h.open || 'N/A'} - ${h.close || 'N/A'}` : 'Cerrado'}</p>
             ))}
          </ReviewSection>

          <Separator />

           <ReviewSection title="Imágenes" stepIndex={6} onEdit={goToStep}>
                <div className="space-y-4">
                    <ReviewItem icon={<ImageIcon />} label="Logo" value={formData.images.logoUrl} />
                    <ReviewItem icon={<ImageIcon />} label="Portada" value={formData.images.coverUrl} />
                     <div>
                        <p className="font-medium">Galería:</p>
                        {formData.images.gallery && formData.images.gallery.length > 0 ? (
                            <ul className="list-disc list-inside pl-4">
                                {formData.images.gallery.map((item, index) => (
                                    <li key={index} className="truncate">{item.url}</li>
                                ))}
                            </ul>
                        ) : (
                            <p>No se añadieron imágenes a la galería.</p>
                        )}
                    </div>
                </div>
            </ReviewSection>

          <Separator />

          <ReviewSection title="Servicios y Métodos de Pago" stepIndex={7} onEdit={goToStep}>
             <p><strong>Servicios:</strong> {formData.services?.join(', ') || 'Ninguno'}</p>
             <p><strong>Métodos de Pago:</strong> {formData.paymentMethods?.join(', ') || 'Ninguno'}</p>
          </ReviewSection>
        </CardContent>
      </Card>
    </div>
  );
}
