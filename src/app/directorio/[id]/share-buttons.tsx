
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface ShareButtonsProps {
  businessName: string;
  businessId: string;
}

const XIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 fill-current">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 7.184L18.901 1.153zm-1.653 19.57h2.608L6.892 2.593H4.032l13.216 18.13z"/>
    </svg>
)

const WhatsappIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 fill-current">
     <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52s-.67-.816-.917-1.103c-.247-.287-.494-.248-.67.025-.174.273-.767.917-.94 1.103-.173.186-.347.297-.52.297-.172 0-.346-.05-.494-.05-1.017.025-1.875.223-2.525.867-1.125 1.125-1.625 2.7-1.625 4.35 0 2.012 1.05 3.738 2.4 5.187 1.52 1.6 3.46 2.65 5.75 3.25.61.15 1.16.223 1.65.223.67 0 1.25-.125 1.65-.25.51-.15 1.48-.625 1.8-1.25s.625-1.25.7-1.5c.075-.25.075-.475.025-.625-.05-.15-.175-.25-.375-.4z"/>
    </svg>
)

const FacebookIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 fill-current">
        <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.494v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z"/>
    </svg>
)

const TelegramIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 fill-current">
        <path d="m9.417 15.181-.397 5.584c.568 0 .814-.244 1.109-.537l2.663-2.545 5.518 4.041c1.012.564 1.725.267 1.998-.931l3.622-16.972.001-.001c.321-1.496-.541-2.081-1.527-1.714l-21.29 8.151c-1.453.564-1.431 1.374-.247 1.741l5.443 1.693 12.643-7.911c.595-.394 1.136-.176.691.218z"/>
    </svg>
)

const InstagramIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 fill-current">
        <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.936 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.314.936 20.646.523 19.859.217 19.093-.08 18.223-.283 16.947-.341A79.52 79.52 0 0 0 12 0zm0 2.163c3.204 0 3.584.012 4.85.07 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.82.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.053 1.17-.249 1.805-.413 2.227-.217.562-.477.96-.896 1.382-.42.419-.82.679-1.381.896-.422.164-1.057.36-2.227.413-1.266.057-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.053-1.805-.249-2.227-.413-.562-.217-.96-.477-1.382-.896-.419-.42-.679-.82-.896-1.381-.164-.422-.36-1.057-.413-2.227-.057-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.053-1.17.249-1.805.413-2.227.217-.562.477-.96.896-1.382.42-.419.82-.679 1.381-.896.422-.164 1.057-.36 2.227-.413A77.52 77.52 0 0 1 12 2.163zM12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z"/>
    </svg>
)

export default function ShareButtons({ businessName, businessId }: ShareButtonsProps) {
  const { toast } = useToast();
  const [pageUrl, setPageUrl] = useState('');

  useEffect(() => {
    setPageUrl(window.location.href);
  }, []);

  if (!pageUrl) return null;

  const shareText = encodeURIComponent(`Echa un vistazo a ${businessName} en Oaxaca Red: ${pageUrl}`);
  
  const socialShares = [
      {
          label: 'Facebook',
          icon: FacebookIcon,
          href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`,
          style: 'bg-[#1877F2] hover:bg-[#1877F2]/90 text-white',
      },
      {
          label: 'X/Twitter',
          icon: XIcon,
          href: `https://twitter.com/intent/tweet?text=${shareText}`,
          style: 'bg-[#1DA1F2] hover:bg-[#1DA1F2]/90 text-white',
      },
      {
          label: 'WhatsApp',
          icon: WhatsappIcon,
          href: `https://wa.me/?text=${shareText}`,
          style: 'bg-[#25D366] hover:bg-[#25D366]/90 text-white',
      },
      {
          label: 'Telegram',
          icon: TelegramIcon,
          href: `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${shareText}`,
          style: 'bg-[#0088cc] hover:bg-[#0088cc]/90 text-white',
      },
      {
          label: 'Instagram',
          icon: InstagramIcon,
          href: `https://www.instagram.com/?url=${encodeURIComponent(pageUrl)}`, // Instagram does not support direct sharing
          style: 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white',
          onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              toast({
                  title: 'Copiado al Portapapeles',
                  description: 'El enlace se ha copiado. ¡Ahora puedes pegarlo en tu historia o publicación de Instagram!',
              });
              navigator.clipboard.writeText(pageUrl);
          }
      },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
       {socialShares.map(social => (
           <Button key={social.label} asChild size="icon" className={social.style}>
               <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Compartir en ${social.label}`}
                onClick={social.onClick}
               >
                   <social.icon />
               </a>
           </Button>
       ))}
    </div>
  );
}

    