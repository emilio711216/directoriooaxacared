
'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { BusinessFormData } from '@/schemas/businessRegistration.schema';
import { Separator } from '@/components/ui/separator';
import { Globe, Phone, MessageSquare, Instagram, Facebook, Twitter, AppWindow } from 'lucide-react'; // Placeholder for TikTok, X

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
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52s-.67-.816-.917-1.103c-.247-.287-.494-.248-.67.025-.174.273-.767.917-.94 1.103-.173.186-.347.297-.52.297-.172 0-.346-.05-.494-.05-1.017.025-1.875.223-2.525.867-1.125 1.125-1.625 2.7-1.625 4.35 0 2.012 1.05 3.738 2.4 5.187 1.52 1.6 3.46 2.65 5.75 3.25.61.15 1.16.223 1.65.223.67 0 1.25-.125 1.65-.25.51-.15 1.48-.625 1.8-1.25s.625-1.25.075-1.5c.075-.25.075-.475.025-.625-.05-.15-.175-.25-.375-.4z"/>
    </svg>
)


export default function Step2({ goToStep }: { goToStep?: (step: number) => void }) {
  const { control } = useFormContext<BusinessFormData>();
  const descriptionValue = useWatch({ control, name: 'description' });
  const descriptionLength = descriptionValue?.length || 0;

  const socialFields = [
    { name: 'contact.phone', icon: Phone, placeholder: '9511234567', label: 'Teléfono de Contacto' },
    { name: 'contact.website', icon: Globe, placeholder: 'https://tu-negocio.com', label: 'Sitio Web' },
    { name: 'contact.whatsapp', icon: WhatsappIcon, placeholder: 'Número o enlace de WhatsApp', label: 'WhatsApp' },
    { name: 'contact.telegram', icon: MessageSquare, placeholder: 'Usuario o enlace de Telegram', label: 'Telegram' },
    { name: 'contact.facebook', icon: Facebook, placeholder: 'URL de tu página de Facebook', label: 'Facebook' },
    { name: 'contact.instagram', icon: Instagram, placeholder: 'URL de tu perfil de Instagram', label: 'Instagram' },
    { name: 'contact.x', icon: XIcon, placeholder: 'URL de tu perfil de X', label: 'X (antes Twitter)' },
    { name: 'contact.tiktok', icon: TikTokIcon, placeholder: 'URL de tu perfil de TikTok', label: 'TikTok' },
  ] as const;

  return (
    <div className="space-y-6">
      <FormField
        control={control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nombre del Negocio</FormLabel>
            <FormControl>
              <Input placeholder="Ej. Restaurante 'El Sabor de Oaxaca'" {...field} />
            </FormControl>
            <FormDescription>
              El nombre con el que tus clientes te conocen.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Descripción Corta</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Describe en pocas palabras qué hace a tu negocio especial. Habla de tus productos, tu ambiente o tu historia."
                className="min-h-[120px]"
                {...field}
              />
            </FormControl>
            <div className="flex justify-between text-xs text-muted-foreground">
                <p>Una descripción atractiva captura más clientes.</p>
                <p className={descriptionLength > 280 ? 'text-destructive' : ''}>
                    {descriptionLength} / 280
                </p>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      <Separator />

       <div>
        <h3 className="text-lg font-medium">Contacto y Redes Sociales</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Ayuda a tus clientes a encontrarte y contactarte (todos los campos son opcionales).
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {socialFields.map(social => (
            <FormField
              key={social.name}
              control={control}
              name={social.name}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <social.icon />
                    <span>{social.label}</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={social.placeholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
