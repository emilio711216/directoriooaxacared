'use client';

import { useState, useEffect } from 'react';

export default function TermsOfServicePage() {
  const [lastUpdated, setLastUpdated] = useState('');

  useEffect(() => {
    setLastUpdated(new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }));
  }, []);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-8 font-headline text-4xl font-bold text-foreground">
        Términos y Condiciones de Servicio
      </h1>
      <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
        <p className="lead">
          Bienvenido a OAXACA RED. Estos términos y condiciones describen las
          reglas y regulaciones para el uso del sitio web de OAXACA RED,
          ubicado en oaxacared.com.
        </p>

        <p>
          Al acceder a este sitio web, asumimos que aceptas estos términos y
          condiciones. No continúes usando OAXACA RED si no estás de acuerdo
          con todos los términos y condiciones establecidos en esta página.
        </p>

        <h2 className="font-headline text-2xl font-bold text-foreground">
          Licencia
        </h2>
        <p>
          A menos que se indique lo contrario, OAXACA RED y/o sus licenciantes
          poseen los derechos de propiedad intelectual de todo el material en
          OAXACA RED. Todos los derechos de propiedad intelectual están
          reservados. Puedes acceder a esto desde OAXACA RED para tu uso
          personal sujeto a las restricciones establecidas en estos términos y
          condiciones.
        </p>
        <p>No debes:</p>
        <ul>
          <li>Republicar material de OAXACA RED</li>
          <li>Vender, alquilar o sublicenciar material de OAXACA RED</li>
          <li>Reproducir, duplicar o copiar material de OAXACA RED</li>
          <li>Redistribuir contenido de OAXACA RED</li>
        </ul>

        <h2 className="font-headline text-2xl font-bold text-foreground">
          Cuentas de Usuario
        </h2>
        <p>
          Cuando creas una cuenta con nosotros, debes proporcionarnos
          información precisa, completa y actual en todo momento. El no hacerlo
          constituye un incumplimiento de los Términos, lo que puede resultar
          en la terminación inmediata de tu cuenta en nuestro Servicio.
        </p>
        <p>
          Eres responsable de salvaguardar la contraseña que utilizas para
          acceder al Servicio y de cualquier actividad o acción bajo tu
          contraseña, ya sea que tu contraseña esté con nuestro Servicio o con
          un servicio de terceros.
        </p>

        <h2 className="font-headline text-2xl font-bold text-foreground">
          Limitación de Responsabilidad
        </h2>
        <p>
          En ningún caso OAXACA RED, ni sus directores, empleados, socios,
          agentes, proveedores o afiliados, serán responsables de daños
          indirectos, incidentales, especiales, consecuentes o punitivos,
          incluidos, entre otros, la pérdida de ganancias, datos, uso, buena
          voluntad u otras pérdidas intangibles, resultantes de (i) tu acceso o
          uso o incapacidad para acceder o usar el Servicio; (ii) cualquier
          conducta o contenido de cualquier tercero en el Servicio; (iii)
          cualquier contenido obtenido del Servicio; y (iv) el acceso no
          autorizado, uso o alteración de tus transmisiones o contenido, ya sea
          basado en garantía, contrato, agravio (incluida la negligencia) o
          cualquier otra teoría legal, ya sea que hayamos sido informados o no
          de la posibilidad de dicho daño.
        </p>
        
        <h2 className="font-headline text-2xl font-bold text-foreground">
          Cambios
        </h2>
        <p>
          Nos reservamos el derecho, a nuestra entera discreción, de modificar
          o reemplazar estos Términos en cualquier momento. Si una revisión es
          importante, intentaremos proporcionar un aviso de al menos 30 días
          antes de que entren en vigencia los nuevos términos. Lo que
          constituye un cambio material se determinará a nuestra entera
          discreción.
        </p>

        {lastUpdated && <p className="mt-8">
          <em>Última actualización: {lastUpdated}</em>
        </p>}
      </div>
    </div>
  );
}