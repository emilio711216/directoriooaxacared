// /app/api/carrusel/save/route.ts
import { requireAuth } from '@/lib/firebase/server-auth';
import { NextResponse } from 'next/server';

// Aseguramos que se ejecuta en Node.js, donde el Admin SDK es compatible
export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    // 1. Exigir autenticación. Si la cookie no es válida, lanzará un error.
    const { uid } = await requireAuth();
    
    // 2. Procesar el cuerpo del request
    const body = await req.json();

    // 3. Aquí iría tu lógica de negocio para guardar los datos del carrusel.
    // Tienes la garantía de que la operación es realizada por un usuario autenticado.
    console.log(`Usuario autenticado (${uid}) está guardando datos:`, body);

    // Ejemplo: guardar en Firestore (necesitarías adminDb del admin.ts)
    // await adminDb.collection('carousels').doc(uid).set(body);

    return NextResponse.json({ ok: true });

  } catch (e: any) {
    // Captura errores de requireAuth (401) u otros errores (500)
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
