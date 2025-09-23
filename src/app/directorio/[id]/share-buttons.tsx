
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Share2, Twitter, Facebook, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ShareButtonsProps {
  businessName: string;
  businessId: string;
}

// X/Twitter icon
const XIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 7.184L18.901 1.153zm-1.653 19.57h2.608L6.892 2.593H4.032l13.216 18.13z"/>
    </svg>
)

// WhatsApp icon
const WhatsappIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current">
     <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52s-.67-.816-.917-1.103c-.247-.287-.494-.248-.67.025-.174.273-.767.917-.94 1.103-.173.186-.347.297-.52.297-.172 0-.346-.05-.494-.05-1.017.025-1.875.223-2.525.867-1.125 1.125-1.625 2.7-1.625 4.35 0 2.012 1.05 3.738 2.4 5.187 1.52 1.6 3.46 2.65 5.75 3.25.61.15 1.16.223 1.65.223.67 0 1.25-.125 1.65-.25.51-.15 1.48-.625 1.8-1.25s.625-1.25.7-1.5c.075-.25.075-.475.025-.625-.05-.15-.175-.25-.375-.4z"/>
    </svg>
)

export default function ShareButtons({ businessName, businessId }: ShareButtonsProps) {
  const { toast } = useToast();
  const [canShare, setCanShare] = useState(false);
  const [pageUrl, setPageUrl] = useState('');

  useEffect(() => {
    // This runs only on the client
    setPageUrl(window.location.href);
    if (navigator.share) {
      setCanShare(true);
    }
  }, []);

  const handleShare = async () => {
    const shareData = {
      title: `Descubre ${businessName} en Oaxaca Red`,
      text: `Echa un vistazo a ${businessName} en el directorio de Oaxaca Red. ¡Creo que te gustará!`,
      url: pageUrl,
    };

    if (canShare) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error('Error al compartir:', error);
        toast({
          title: 'Error al compartir',
          description: 'No se pudo abrir el diálogo para compartir.',
          variant: 'destructive',
        });
      }
    }
  };
  
  if (canShare) {
    return (
      <Button onClick={handleShare} variant="outline" className="bg-background/80 hover:bg-background">
        <Share2 className="mr-2 h-4 w-4" />
        Compartir
      </Button>
    );
  }

  const shareText = encodeURIComponent(`Echa un vistazo a ${businessName} en Oaxaca Red: ${pageUrl}`);
  
  return (
    <div className="flex items-center gap-2">
       <Button asChild variant="outline" size="icon" className="bg-background/80 hover:bg-background">
         <a 
           href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`} 
           target="_blank" 
           rel="noopener noreferrer"
           aria-label="Compartir en Facebook"
         >
           <Facebook />
         </a>
       </Button>
        <Button asChild variant="outline" size="icon" className="bg-background/80 hover:bg-background">
         <a 
           href={`https://twitter.com/intent/tweet?text=${shareText}`}
           target="_blank" 
           rel="noopener noreferrer"
            aria-label="Compartir en X/Twitter"
         >
           <XIcon />
         </a>
       </Button>
        <Button asChild variant="outline" size="icon" className="bg-background/80 hover:bg-background">
         <a 
            href={`https://wa.me/?text=${shareText}`}
            target="_blank" 
            rel="noopener noreferrer"
            aria-label="Compartir en WhatsApp"
         >
           <WhatsappIcon />
         </a>
       </Button>
    </div>
  );
}
