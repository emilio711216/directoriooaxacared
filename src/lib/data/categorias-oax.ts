

// Tipos
export type Subcat = { nombre: string; slug: string };
export type Categoria = {
  nombre: string;
  slug: string;
  icon: string; // Nombre del icono de Lucide
  subcategorias: Subcat[];
  tags: string[]; // etiquetas sugeridas por categoría
  recommendedCalendarMode?: 'appointments' | 'reservations'; // Modo de calendario sugerido
};

// Utilidades rápidas
export const toSlug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const NEW_CATEGORIAS_DATA = [
    {
      "id": "gastronomia-oaxaquena",
      "nombre": "Gastronomía Oaxaqueña",
      "recommendedCalendarMode": "reservations",
      "subcategorias": [
        "Tlayudas", "Mole", "Tamales", "Memelas", "Chapulines", "Quesillo",
        "Chocolate artesanal", "Café de especialidad", "Pan de yema",
        "Tortillas y totopos", "Salsas y adobos", "Atole y tejate",
        "Cocina tradicional", "Restaurantes familiares", "Cocina gourmet",
        "Catering y banquetes", "Comida rápida local", "Jugos y antojitos",
        "Helados y nieves"
      ]
    },
    {
      "id": "salud-integral",
      "nombre": "Salud Integral",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Medicina general", "Odontología", "Ortodoncia", "Ginecología",
        "Pediatría", "Medicina interna", "Cardiología", "Dermatología",
        "Traumatología", "Oftalmología", "Otorrinolaringología",
        "Psiquiatría", "Psicología", "Nutrición", "Medicina alternativa",
        "Acupuntura", "Rehabilitación física", "Farmacias", "Laboratorios clínicos",
        "Clínicas privadas", "Hospitales", "Veterinaria", "Enfermería a domicilio",
        "Terapia ocupacional", "Fisioterapia", "Podología", "Radiología",
        "Análisis clínicos", "Urgencias médicas", "Homeopatía"
      ]
    },
    {
      "id": "turismo",
      "nombre": "Turismo",
      "recommendedCalendarMode": "reservations",
      "subcategorias": [
        "Agencias de viajes", "Guías turísticos", "Hoteles", "Cabañas",
        "Hostales", "Casas de huéspedes", "Campamentos", "Tours culturales",
        "Tours de naturaleza", "Ecoturismo", "Turismo comunitario",
        "Transporte turístico", "Restaurantes turísticos", "Parques y balnearios",
        "Zonas arqueológicas", "Museos", "Playas", "Lagunas y presas",
        "Montañas y senderos", "Ferias y festivales", "Miradores y paisajes",
        "Renta de autos", "Renta de bicicletas", "Experiencias gastronómicas"
      ]
    },
    {
      "id": "artesania-productos",
      "nombre": "Artesanía y Productos Locales",
      "recommendedCalendarMode": "reservations",
      "subcategorias": [
        "Barro negro", "Alebrijes", "Textiles de telar", "Bordados",
        "Joyería artesanal", "Velas tradicionales", "Mezcal", "Miel",
        "Grana cochinilla", "Sombreros y palma", "Madera tallada",
        "Instrumentos musicales", "Canastos", "Rebozos", "Cerámica",
        "Juguetes artesanales", "Productos orgánicos", "Productos de palma"
      ]
    },
    {
      "id": "servicios-profesionales",
      "nombre": "Servicios Profesionales",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Abogados", "Contadores", "Notarías", "Consultores", "Arquitectos",
        "Ingenieros", "Diseñadores gráficos", "Fotógrafos", "Desarrollo web",
        "Marketing digital", "Asesorías empresariales", "Traducción", "Coaching",
        "Psicopedagogía", "Gestores de trámites"
      ]
    },
    {
      "id": "hogar-reparaciones",
      "nombre": "Hogar y Reparaciones",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Plomería", "Electricidad", "Carpintería", "Aluminio y herrería",
        "Reparación de electrodomésticos", "Reparación de celulares", "Cerrajería",
        "Pintura", "Jardinería", "Limpieza", "Mantenimiento residencial",
        "Vidriería", "Construcción ligera", "Decoración", "Instalación de aires acondicionados"
      ]
    },
    {
      "id": "comercio",
      "nombre": "Comercio",
      "recommendedCalendarMode": "reservations",
      "subcategorias": [
        "Abarrotes", "Misceláneas", "Tiendas de ropa", "Zapaterías", "Ferreterías",
        "Farmacias", "Papelerías", "Mercados", "Supermercados", "Tianguis",
        "Joyerías", "Tiendas de electrónicos", "Tiendas de muebles",
        "Tiendas naturistas", "Distribuidores mayoristas"
      ]
    },
    {
      "id": "educacion",
      "nombre": "Educación",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Preescolar", "Primaria", "Secundaria", "Preparatoria", "Universidad",
        "Escuelas técnicas", "Cursos de idiomas", "Cursos de computación",
        "Clases de música", "Clases de danza", "Clases de arte",
        "Clases de deportes", "Asesorías académicas", "Bibliotecas", "Educación en línea"
      ]
    },
    {
      "id": "deportes",
      "nombre": "Deportes",
      "recommendedCalendarMode": "reservations",
      "subcategorias": [
        "Fútbol", "Béisbol", "Softbol", "Voleibol", "Básquetbol", "Natación",
        "Atletismo", "Gimnasios", "Artes marciales", "Boxeo", "Yoga", "Pilates",
        "Ciclismo", "Deportes extremos", "Arbitraje y entrenadores"
      ]
    },
    {
      "id": "transporte",
      "nombre": "Transporte",
      "recommendedCalendarMode": "reservations",
      "subcategorias": [
        "Taxis", "Mototaxis", "Colectivos", "Autobuses", "Renta de autos",
        "Transporte turístico", "Transporte escolar", "Transporte de carga",
        "Mudanzas", "Mensajería", "Paquetería", "Transporte marítimo",
        "Transporte aéreo", "Estacionamientos", "Mecánicos"
      ]
    },
    {
      "id": "mascotas",
      "nombre": "Mascotas",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Veterinarios", "Clínicas veterinarias", "Farmacia veterinaria",
        "Estética canina", "Hospedaje de mascotas", "Adiestramiento", "Guarderías",
        "Rescate animal", "Adopciones", "Accesorios para mascotas", "Alimento para mascotas",
        "Peces y acuarios", "Aves", "Gatos", "Perros"
      ]
    },
    {
      "id": "empleos-oficios",
      "nombre": "Empleos y Oficios",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Albañilería", "Cocina", "Costura", "Carpintería", "Plomería",
        "Electricidad", "Limpieza", "Jardinería", "Chóferes", "Seguridad",
        "Meseros", "Panaderos", "Mecánicos", "Freelancers", "Servicios generales"
      ]
    },
    {
      "id": "tecnologia-comunicacion",
      "nombre": "Tecnología y Comunicación",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Tiendas de celulares", "Reparación de celulares", "Cibercafés",
        "Proveedores de internet", "Telefonía", "Televisión por cable",
        "Medios digitales", "Tiendas de cómputo", "Redes y seguridad"
      ]
    },
    {
      "id": "construccion-inmuebles",
      "nombre": "Construcción e Inmuebles",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Venta de terrenos", "Venta de casas", "Renta de casas",
        "Renta de departamentos", "Inmobiliarias", "Arquitectura",
        "Materiales de construcción", "Maquinaria de construcción",
        "Diseño de interiores", "Topografía", "Ingeniería civil",
        "Urbanismo", "Contratistas", "Obra pública", "Remodelaciones"
      ]
    },
    {
      "id": "belleza-estilo-vida",
      "nombre": "Belleza y Estilo de Vida",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Estéticas", "Barberías", "Spas", "Tiendas de moda", "Salones de uñas",
        "Maquillistas", "Perfumerías", "Tiendas de cosméticos", "Ropa y accesorios",
        "Centros de bronceado", "Masajes", "Clínicas de belleza", "Peluquerías",
        "Tatuajes", "Piercings"
      ]
    },
    {
      "id": "eventos-entretenimiento",
      "nombre": "Eventos y Entretenimiento",
      "recommendedCalendarMode": "reservations",
      "subcategorias": [
        "Organización de bodas", "XV años", "Fiestas infantiles", "Salones de eventos",
        "Banquetes", "Sonido e iluminación", "DJ", "Grupos musicales", "Decoradores",
        "Renta de mobiliario", "Ferias y festivales", "Circos y espectáculos",
        "Cine", "Teatro", "Actividades culturales"
      ]
    },
    {
      "id": "publicidad-medios",
      "nombre": "Publicidad y Medios",
      "recommendedCalendarMode": "appointments",
      "subcategorias": [
        "Radio", "Televisión", "Prensa", "Medios digitales",
        "Publicidad en redes sociales", "Publicidad impresa", "Lonas y banners",
        "Volantes y flyers", "Productoras audiovisuales", "Agencias de publicidad",
        "Fotografía publicitaria", "Video publicitario", "Marketing digital",
        "SEO y SEM", "Relaciones públicas"
      ]
    }
];

const ICONS_MAP: { [key: string]: string } = {
    'gastronomia-oaxaquena': 'UtensilsCrossed',
    'salud-integral': 'HeartPulse',
    'turismo': 'Map',
    'artesania-productos': 'Palette',
    'servicios-profesionales': 'Briefcase',
    'hogar-reparaciones': 'Wrench',
    'comercio': 'Store',
    'educacion': 'BookOpen',
    'deportes': 'Bike',
    'transporte': 'Car',
    'mascotas': 'Dog',
    'empleos-oficios': 'Users',
    'tecnologia-comunicacion': 'Laptop',
    'construccion-inmuebles': 'Building',
    'belleza-estilo-vida': 'Scissors',
    'eventos-entretenimiento': 'CalendarDays',
    'publicidad-medios': 'Megaphone'
};


export const CATEGORIAS_OAX: Categoria[] = NEW_CATEGORIAS_DATA.map(cat => ({
    nombre: cat.nombre,
    slug: cat.id,
    icon: ICONS_MAP[cat.id] || 'Store', // Icono por defecto si no se encuentra
    recommendedCalendarMode: cat.recommendedCalendarMode as 'appointments' | 'reservations' | undefined,
    subcategorias: cat.subcategorias.map(sub => ({
        nombre: sub,
        slug: toSlug(sub)
    })),
    tags: [] // Se deja vacío ya que la nueva estructura no lo provee
}));

// Lista de categorías que requieren cédula profesional
export const REQUIRES_PROFESSIONAL_INFO = ['salud-integral', 'servicios-profesionales', 'construccion-inmuebles'];

// Helpers para UI
export const CATEGORY_OPTIONS = CATEGORIAS_OAX.map(c => ({ label: c.nombre, value: c.slug }));

// Acepta subcategorías en múltiples formatos y retorna {label,value}
export const getSubcategoryOptions = (catSlug: string) => {
  const raw = CATEGORIAS_OAX.find(c => c.slug === catSlug)?.subcategorias ?? [];
  return raw.map((s: any) => {
    // formatos tolerados: string | {nombre|name|label, slug|value}
    if (typeof s === 'string') {
      return { label: s, value: toSlug(s) };
    }
    const label = s.label ?? s.nombre ?? s.name ?? '';
    const value = s.value ?? s.slug ?? toSlug(label);
    return { label: String(label), value: String(value) };
  }).filter(opt => !!opt.label && !!opt.value);
};

export const getSuggestedTagsByCategory = (catSlug: string) =>
  CATEGORIAS_OAX.find(c => c.slug === catSlug)?.tags ?? [];

    

    

