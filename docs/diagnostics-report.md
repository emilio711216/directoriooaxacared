# Informe de Diagnóstico - Errores de Permisos y Renderizado

## Resumen de la Problemática
El sistema presenta una serie de errores críticos de permisos y renderizado que impiden a los usuarios realizar acciones fundamentales. Los problemas se derivan principalmente de una desalineación entre las reglas de seguridad de Firestore (`firestore.rules`) y la lógica de acceso a datos en los componentes de frontend de Next.js/React.

## Problemas Principales Identificados

1.  **Bloqueo de Acceso para Propietarios (Error de Permisos `READ`):**
    *   **Síntoma:** El dueño de un negocio navega a su panel de control (`/dashboard/mis-negocios/[id]`) y recibe un error de **"Sin permisos para ver este negocio"**.
    *   **Análisis:** La raíz del problema es una regla de seguridad de Firestore que es demasiado restrictiva. Cuando el componente de la página de gestión intenta listar las subcolecciones del negocio (empleos, cupones, etc.), la consulta incluye documentos que no están en estado `'active'`. Las reglas de seguridad actuales no conceden al propietario (`ownerId`) un permiso de lectura incondicional sobre sus propios documentos, por lo que Firestore deniega la consulta y el frontend lo interpreta como una falta de autorización.

2.  **Imposibilidad de Dejar Opiniones (Error de Permisos `WRITE`):**
    *   **Síntoma:** Un usuario autenticado (que no es el dueño) intenta dejar una opinión en la ficha pública de un negocio y la acción falla.
    *   **Análisis:** La colección `reviewTags` bajo cada negocio carece de una regla `allow create` en `firestore.rules`. Esto impide que cualquier usuario, aunque esté autenticado, pueda crear un nuevo documento para registrar su voto.

3.  **No Visualización de Opiniones en el Panel (Error de Lógica de Renderizado):**
    *   **Síntoma:** Incluso si los votos de opinión se registran correctamente en la base de datos (campo `reviewTagCounts` del documento del negocio), la sección "Opiniones de la Comunidad" en el panel del dueño sigue mostrando "Aún no hay opiniones...".
    *   **Análisis:** El problema reside en el componente `src/app/dashboard/mis-negocios/[id]/page.tsx`. La lógica de renderizado (JSX) que debe mostrar las opiniones es defectuosa. Se ha identificado que la variable utilizada para mapear los votos (`tagsWithVotes`) fue declarada en un ámbito incorrecto (`useEffect` en lugar del cuerpo del componente), haciéndola inaccesible para la parte de la interfaz que debe mostrarla. Esto provoca un error en tiempo de ejecución que impide que el componente se renderice.

## Archivos Relevantes

*   **`firestore.rules`**: Contiene las reglas de seguridad que están causando los conflictos de permisos.
*   **`src/app/dashboard/mis-negocios/[id]/page.tsx`**: Componente del panel de control del dueño donde ocurren los errores de permiso de lectura y de renderizado de opiniones.
*   **`src/app/directorio/[id]/review-tagger.tsx`**: Componente de la ficha pública donde falla la acción de votar debido a permisos de escritura.
*   **`src/ai/flows/manage-review-tags.ts`**: El server-flow que debería manejar la lógica de votos, pero que no puede ser invocado si las reglas del cliente fallan primero.
