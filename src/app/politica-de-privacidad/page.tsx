'use client';

import { useState, useEffect } from 'react';

export default function PrivacyPolicyPage() {
  const [lastUpdated, setLastUpdated] = useState('');

  useEffect(() => {
    setLastUpdated(new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }));
  }, []);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-8 font-headline text-4xl font-bold text-foreground">
        Política de Privacidad
      </h1>
      <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
        <p className="lead">
          Tu privacidad es importante para nosotros. Es política de OAXACA RED
          respetar tu privacidad con respecto a cualquier información que podamos
          recopilar de ti a través de nuestro sitio web, oaxacared.com, y
          otros sitios que poseemos y operamos.
        </p>

        <h2 className="font-headline text-2xl font-bold text-foreground">
          Información que Recopilamos
        </h2>
        <p>
          Solo pedimos información personal cuando realmente la necesitamos para
          proporcionarte un servicio. La recopilamos por medios justos y legales,
          con tu conocimiento y consentimiento. También te informamos por qué la
          recopilamos y cómo se utilizará.
        </p>
        <p>
          La información que recopilamos puede incluir tu nombre, dirección de
          correo electrónico, número de teléfono y otros detalles que nos
          proporciones voluntariamente al registrarte en una cuenta, suscribirte
          a nuestro boletín o contactarnos a través de formularios.
        </p>

        <h2 className="font-headline text-2xl font-bold text-foreground">
          Uso de la Información
        </h2>
        <p>
          Utilizamos la información que recopilamos para operar y mantener
          nuestro sitio web, mejorar tu experiencia, entender cómo utilizas
          nuestro sitio, desarrollar nuevos productos, servicios y
          funcionalidades, y para comunicarnos contigo, ya sea directamente o a
          través de uno de nuestros socios, incluso para servicio al cliente,
          para proporcionarte actualizaciones y otra información relacionada con
          el sitio web, y con fines de marketing y promoción.
        </p>
        
        <h2 className="font-headline text-2xl font-bold text-foreground">
          Seguridad de los Datos
        </h2>
        <p>
          La seguridad de tus datos es importante para nosotros. Solo retenemos
          la información recopilada durante el tiempo necesario para
          proporcionarte el servicio solicitado. Los datos que almacenamos, los
          protegeremos dentro de medios comercialmente aceptables para prevenir
          pérdidas y robos, así como acceso, divulgación, copia, uso o
          modificación no autorizados.
        </p>
        
        <h2 className="font-headline text-2xl font-bold text-foreground">
          Cookies
        </h2>
        <p>
          Utilizamos "cookies" para recopilar información sobre ti y tu
          actividad en nuestro sitio. Una cookie es un pequeño fragmento de
          datos que nuestro sitio web almacena en tu computadora y al que accede
          cada vez que nos visitas, para que podamos entender cómo usas nuestro
          sitio. Esto nos ayuda a servirte contenido basado en las preferencias
          que has especificado.
        </p>

        <h2 className="font-headline text-2xl font-bold text-foreground">
          Enlaces a Otros Sitios
        </h2>
        <p>
          Nuestro sitio web puede tener enlaces a sitios externos que no son
          operados por nosotros. Ten en cuenta que no tenemos control sobre el
          contenido y las prácticas de estos sitios, y no podemos aceptar
          responsabilidad alguna por sus respectivas políticas de privacidad.
        </p>

        {lastUpdated && <p className="mt-8">
          <em>Última actualización: {lastUpdated}</em>
        </p>}
      </div>
    </div>
  );
}