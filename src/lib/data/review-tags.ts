export type ReviewTag = {
  id: string;
  label: string;
  icon: string; // Emoji
  category: 'general' | 'quality' | 'service' | 'ambiance' | 'price';
  sentiment: 'positive' | 'neutral' | 'negative';
};

export const REVIEW_TAG_OPTIONS: ReviewTag[] = [
  // General
  {
    id: 'recomendado',
    label: 'Recomendado',
    icon: '✅',
    category: 'general',
    sentiment: 'positive',
  },
  {
    id: 'volveria',
    label: 'Volvería',
    icon: '🔁',
    category: 'general',
    sentiment: 'positive',
  },
  {
    id: 'no-me-gusto',
    label: 'No me gustó',
    icon: '👎',
    category: 'general',
    sentiment: 'negative',
  },
  // Calidad
  {
    id: 'alta-calidad',
    label: 'Alta calidad',
    icon: '✨',
    category: 'quality',
    sentiment: 'positive',
  },
   {
    id: 'sabor-delicioso',
    label: 'Sabor delicioso',
    icon: '😋',
    category: 'quality',
    sentiment: 'positive',
  },
  // Servicio
  {
    id: 'servicio-amable',
    label: 'Servicio amable',
    icon: '😊',
    category: 'service',
    sentiment: 'positive',
  },
  {
    id: 'atencion-rapida',
    label: 'Atención rápida',
    icon: '⚡',
    category: 'service',
    sentiment: 'positive',
  },
  // Ambiente
  {
    id: 'ambiente-agradable',
    label: 'Ambiente agradable',
    icon: '😍',
    category: 'ambiance',
    sentiment: 'positive',
  },
  {
    id: 'lugar-limpio',
    label: 'Lugar limpio',
    icon: '✨',
    category: 'ambiance',
    sentiment: 'positive',
  },
  // Precio
  {
    id: 'buen-precio',
    label: 'Buen precio',
    icon: '💰',
    category: 'price',
    sentiment: 'positive',
  },
  {
    id: 'caro',
    label: 'Demasiado caro',
    icon: '💸',
    category: 'price',
    sentiment: 'negative',
  },
];
