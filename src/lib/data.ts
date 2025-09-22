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
  // Cañada
  { id: 'cuicatlan', name: 'Cuicatlán', regionId: 'canada' },
  { id: 'huautla', name: 'Huautla de Jiménez', regionId: 'canada' },
  { id: 'teotitlan', name: 'Teotitlán de Flores Magón', regionId: 'canada' },
  // Costa
  { id: 'huatulco', name: 'Santa María Huatulco', regionId: 'costa' },
  { id: 'juquila', name: 'Santa Catarina Juquila', regionId: 'costa' },
  { id: 'pinotepa_nacional', name: 'Santiago Pinotepa Nacional', regionId: 'costa' },
  { id: 'puerto_escondido', name: 'San Pedro Mixtepec (Puerto Escondido)', regionId: 'costa' },
  { id: 'pochutla', name: 'San Pedro Pochutla', regionId: 'costa' },
  { id: 'tonameca', name: 'Santa María Tonameca (Mazunte)', regionId: 'costa' },
  // Istmo
  { id: 'ixtepec', name: 'Ciudad Ixtepec', regionId: 'istmo' },
  { id: 'juchitan', name: 'Juchitán de Zaragoza', regionId: 'istmo' },
  { id: 'matias_romero', name: 'Matías Romero Avendaño', regionId: 'istmo' },
  { id: 'salina_cruz', name: 'Salina Cruz', regionId: 'istmo' },
  { id: 'tehuantepec', name: 'Santo Domingo Tehuantepec', regionId: 'istmo' },
  // Mixteca
  { id: 'huajuapan', name: 'Huajuapan de León', regionId: 'mixteca' },
  { id: 'juxtlahuaca', name: 'Santiago Juxtlahuaca', regionId: 'mixteca' },
  { id: 'nochixtlan', name: 'Asunción Nochixtlán', regionId: 'mixteca' },
  { id: 'teposcolula', name: 'San Pedro y San Pablo Teposcolula', regionId: 'mixteca' },
  { id: 'tlaxiaco', name: 'Heroica Ciudad de Tlaxiaco', regionId: 'mixteca' },
  // Papaloapan
  { id: 'acatlan', name: 'Acatlán de Pérez Figueroa', regionId: 'papaloapan' },
  { id: 'loma_bonita', name: 'Loma Bonita', regionId: 'papaloapan' },
  { id: 'tuxtepec', name: 'San Juan Bautista Tuxtepec', regionId: 'papaloapan' },
  // Sierra Norte
  { id: 'ixtepeji', name: 'Santa Catarina Ixtepeji', regionId: 'sierra_norte' },
  { id: 'ixtlan', name: 'Ixtlán de Juárez', regionId: 'sierra_norte' },
  { id: 'villa_alta', name: 'Villa Talea de Castro', regionId: 'sierra_norte' },
  { id: 'zacatepec', name: 'Mixistlán de la Reforma', regionId: 'sierra_norte' },
  // Sierra Sur
  { id: 'miahuatlan', name: 'Miahuatlán de Porfirio Díaz', regionId: 'sierra_sur' },
  { id: 'putla', name: 'Putla Villa de Guerrero', regionId: 'sierra_sur' },
  { id: 'sola_de_vega', name: 'Villa Sola de Vega', regionId: 'sierra_sur' },
  // Valles Centrales
  { id: 'oaxaca_de_juarez', name: 'Oaxaca de Juárez', regionId: 'valles_centrales' },
  { id: 'ocotlan', name: 'Ocotlán de Morelos', regionId: 'valles_centrales' },
  { id: 'san_agustin_etla', name: 'San Agustín Etla', regionId: 'valles_centrales' },
  { id: 'san_antonio_castillo_velasco', name: 'San Antonio de la Cal', regionId: 'valles_centrales' },
  { id: 'san_bartolo_coyotepec', name: 'San Bartolo Coyotepec', regionId: 'valles_centrales' },
  { id: 'santa_cruz_xoxocotlan', name: 'Santa Cruz Xoxocotlán', regionId: 'valles_centrales' },
  { id: 'santa_lucia_del_camino', name: 'Santa Lucía del Camino', regionId: 'valles_centrales' },
  { id: 'teotitlan_del_valle', name: 'Teotitlán del Valle', regionId: 'valles_centrales' },
  { id: 'tlacolula', name: 'Tlacolula de Matamoros', regionId: 'valles_centrales' },
  { id: 'villa_de_zaachila', name: 'Villa de Zaachila', regionId: 'valles_centrales' },
  { id: 'zimatlan', name: 'Zimatlán de Álvarez', regionId: 'valles_centrales' },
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
    municipalityId: 'san_bartolo_coyotepec',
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
