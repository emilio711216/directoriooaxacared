export type Category = {
  id: string;
  name: string;
  icon: string;
};

export type Region = {
  id: string;
  name: string;
};

export type Municipality = {
  id: string;
  name: string;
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

export const categories: Category[] = [
  { id: 'artesanias', name: 'Artesanías', icon: 'Palette' },
  { id: 'gastronomia', name: 'Gastronomía', icon: 'UtensilsCrossed' },
  { id: 'mezcalerias', name: 'Mezcalerías', icon: 'GlassWater' },
  { id: 'tours', name: 'Tours', icon: 'Map' },
  { id: 'hospedaje', name: 'Hospedaje', icon: 'BedDouble' },
  { id: 'textiles', name: 'Textiles', icon: 'WrapText' },
  { id: 'cafeterias', name: 'Cafeterías', icon: 'Coffee' },
  { id: 'arte', name: 'Arte y Galerías', icon: 'Paintbrush' },
  { id: 'mercados', name: 'Mercados', icon: 'ShoppingBasket' },
  { id: 'salud', name: 'Salud y Bienestar', icon: 'HeartPulse' },
  { id: 'eventos', name: 'Eventos y Bodas', icon: 'CalendarDays' },
  { id: 'transporte', name: 'Transporte', icon: 'Car' },
  { id: 'educacion', name: 'Talleres', icon: 'BookOpen' },
  { id: 'servicios', name: 'Servicios', icon: 'Wrench' },
  { id: 'tiendas', name: 'Tiendas', icon: 'Store' },
];

export const businesses: Business[] = [
  {
    id: '1',
    name: 'Tierra del Sol',
    description: 'Alta cocina oaxaqueña con ingredientes de la milpa y el mar.',
    category: 'Gastronomía',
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
    category: 'Mezcalerías',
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
    category: 'Artesanías',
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
    category: 'Hospedaje',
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
    category: 'Cafeterías',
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
    category: 'Textiles',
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
    category: 'Arte y Galerías',
    categoryId: 'arte',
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
    category: 'Mercados',
    categoryId: 'mercados',
    image: 'business-8',
    rating: 4.4,
    reviewsCount: 500,
    regionId: 'valles_centrales',
    municipalityId: 'oaxaca_de_juarez',
  },
];
