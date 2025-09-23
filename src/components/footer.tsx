import Link from 'next/link';
import Logo from './logo';

export default function Footer() {
  return (
    <footer className="bg-secondary/30">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="flex flex-col">
            <Logo />
            <p className="mt-2 text-sm text-muted-foreground">
              Tu guía a las mejores experiencias en Oaxaca.
            </p>
          </div>
          <div>
            <h3 className="font-headline font-semibold text-foreground">
              Explorar
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/directorio" className="text-sm text-muted-foreground hover:text-primary">
                  Directorio
                </Link>
              </li>
               <li>
                <Link href="/planes" className="text-sm text-muted-foreground hover:text-primary">
                  Planes
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Emergencias
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-headline font-semibold text-foreground">
              Comunidad
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Unete
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Oportunidades
                </Link>
              </li>
              <li>
                <Link href="/comunidad/eventos" className="text-sm text-muted-foreground hover:text-primary">
                  Eventos
                </Link>
              </li>
               <li>
                <Link href="/comunidad/cupones" className="text-sm text-muted-foreground hover:text-primary">
                  Cupones
                </Link>
              </li>
               <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Empleos
                </Link>
              </li>
               <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  ¿Sabías que?
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-headline font-semibold text-foreground">
              Legal
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/terminos-de-servicio" className="text-sm text-muted-foreground hover:text-primary">
                  Términos de Servicio
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidad" className="text-sm text-muted-foreground hover:text-primary">
                  Política de Privacidad
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} DirectorioOaxacaRed. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
