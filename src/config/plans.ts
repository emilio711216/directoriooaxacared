
export type PlanId = 'free' | 'basic' | 'premium';

export interface Plan {
  label: string;
  price: string;
  priceDescription: string;
  maxGallery: number;
  maxTags: number;
  maxServices: number;
  extras: {
    calendar: boolean;
    featuredBadge: boolean;
  };
}

export const PLANES: Record<PlanId, Plan> = {
  free:    { 
    label: 'Gratis',
    price: '$0',
    priceDescription: 'Para empezar a tener presencia',
    maxGallery: 2, 
    maxTags: 5,  
    maxServices: 5,  
    extras:{ calendar:false, featuredBadge:false } 
  },
  basic:   { 
    label: 'Básico',
    price: '$99',
    priceDescription: 'Para negocios que buscan crecer',
    maxGallery: 6, 
    maxTags: 10, 
    maxServices: 10, 
    extras:{ calendar:false, featuredBadge:true  } 
  },
  premium: { 
    label: 'Premium',
    price: '$199',
    priceDescription: 'Para máxima visibilidad y herramientas',
    maxGallery: 15,
    maxTags: 20, 
    maxServices: 20, 
    extras:{ calendar:true,  featuredBadge:true  } 
  },
};
