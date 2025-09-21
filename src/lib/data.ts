import { CATEGORIAS_OAX, type Categoria } from './data/categorias-oax';

// Re-export Categoria type from the new file
export type { Categoria };

export type Region = {
  id: string;
  name: string;
};

export type Municipality = {
  id: string;
  name:string;
  regionId: string;
};

export type Business = {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryId: string;
  image: string;
  rating: number;
  reviewsCount: number;
  regionId: string;
  municipalityId: string;
};

export const regions: Region[] = [
  { id: 'canada', name: 'Cañada' },
  { id: 'costa', name: 'Costa' },
  { id: 'istmo', name: 'Istmo' },
  { id: 'mixteca', name: 'Mixteca' },
  { id: 'papaloapan', name: 'Papaloapan' },
  { id: 'sierra_norte', name: 'Sierra Norte' },
  { id: 'sierra_sur', name: 'Sierra Sur' },
  { id: 'valles_centrales', name: 'Valles Centrales' },
];

export const municipalities: Municipality[] = [
  { id: 'oaxaca_de_juarez', name: 'Oaxaca de Juárez', regionId: 'valles_centrales' },
  { id: 'san_bartolo', name: 'San Bartolo Coyotepec', regionId: 'valles_centrales' },
  { id: 'ixtepeji', name: 'Santa Catarina Ixtepeji', regionId: 'sierra_norte' },
  { id: 'puerto_escondido', name: 'Puerto Escondido', regionId: 'costa' },
];

const getCategoryName = (slug: string) => {
    return CATEGORIAS_OAX.find(c => c.slug === slug)?.nombre || 'Categoría';
}


export const businesses: Business[] = [
  {
    id: '1',
    name: 'Tierra del Sol',
    description: 'Alta cocina oaxaqueña con ingredientes de la milpa y el mar.',
    category: getCategoryName('gastronomia'),
    categoryId: 'gastronomia',
    image: 'business-1',
    rating: 4.8,
    reviewsCount: 134,
    regionId: 'valles_centrales',
    municipalityId: 'oaxaca_de_juarez',
  },
  {
    id: '2',
    name: 'Mezcaloteca',
    description: 'Biblioteca de mezcales. Degustaciones guiadas y venta de mezcales de pequeños productores.',
    category: getCategoryName('mezcalerias'),
    categoryId: 'mezcalerias',
    image: 'business-2',
    rating: 4.9,
    reviewsCount: 250,
    regionId: 'valles_centrales',
    municipalityId: 'oaxaca_de_juarez',
  },
  {
    id: '3',
    name: 'Colectivo 1050°',
    description: 'Innovadora alfarería de barro negro de San Bartolo Coyotepec.',
    category: getCategoryName('artesanias'),
    categoryId: 'artesanias',
    image: 'business-3',
    rating: 4.7,
    reviewsCount: 88,
    regionId: 'valles_centrales',
    municipalityId: 'san_bartolo',
  },
  {
    id: '4',
    name: 'Hotel Escondido Oaxaca',
    description: 'Lujo y diseño en el corazón de la ciudad, con una terraza espectacular.',
    category: getCategoryName('hospedaje'),
    categoryId: 'hospedaje',
    image: 'business-4',
    rating: 4.6,
    reviewsCount: 112,
    regionId: 'valles_centrales',
    municipalityId: 'oaxaca_de_juarez',
  },
  {
    id: '5',
    name: 'Boulenc',
    description: 'Panadería artesanal, cafetería y restaurante con un patio encantador.',
    category: getCategoryName('cafeterias'),
    categoryId: 'cafeterias',
    image: 'business-5',
    rating: 4.7,
    reviewsCount: 345,
    regionId: 'valles_centrales',
    municipalityId: 'oaxaca_de_juarez',
  },
  {
    id: '6',
    name: 'Lanii',
    description: 'Textiles y prendas de diseño contemporáneo, hechos a mano por artesanos locales.',
    category: getCategoryName('textiles'),
    categoryId: 'textiles',
    image: 'business-6',
    rating: 4.9,
    reviewsCount: 45,
    regionId: 'valles_centrales',
    municipalityId: 'oaxaca_de_juarez',
  },
  {
    id: '7',
    name: 'Galería Quetzalli',
    description: 'Espacio dedicado al arte contemporáneo mexicano y latinoamericano.',
    category: getCategoryName('arte-galerias'),
    categoryId: 'arte-galerias',
    image: 'business-7',
    rating: 4.5,
    reviewsCount: 30,
    regionId: 'valles_centrales',
    municipalityId: 'oaxaca_de_juarez',
  },
  {
    id: '8',
    name: 'Mercado 20 de Noviembre',
    description: 'El famoso pasillo de humo y la gastronomía local más auténtica.',
    category: getCategoryName('mercados'),
    categoryId: 'mercados',
    image: 'business-8',
    rating: 4.4,
    reviewsCount: 500,
    regionId: 'valles_centrales',
    municipalityId: 'oaxaca_de_juarez',
  },
];
