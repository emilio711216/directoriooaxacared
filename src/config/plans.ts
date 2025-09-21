
export type PlanId = 'free' | 'basic' | 'premium';

export const PLANES: Record<PlanId, {
  label: string;
  maxGallery: number;
  maxTags: number;
  maxServices: number;
  extras: {
    calendar: boolean;
    featuredBadge: boolean;
  };
}> = {
  free:    { label:'Gratis',  maxGallery: 2, maxTags: 5,  maxServices: 5,  extras:{ calendar:false, featuredBadge:false } },
  basic:   { label:'Básico',  maxGallery: 6, maxTags: 10, maxServices: 10, extras:{ calendar:false, featuredBadge:true  } },
  premium: { label:'Premium', maxGallery: 15,maxTags: 20, maxServices: 20, extras:{ calendar:true,  featuredBadge:true  } },
};
