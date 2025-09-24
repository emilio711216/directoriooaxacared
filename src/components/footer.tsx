
import Link from 'next/link';
import Logo from './logo';
import { Facebook, Instagram, Twitter } from 'lucide-react';

const XIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 fill-current">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 7.184L18.901 1.153zm-1.653 19.57h2.608L6.892 2.593H4.032l13.216 18.13z"/>
    </svg>
)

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
             <div className="mt-4 flex space-x-4">
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Facebook className="h-6 w-6" />
                <span className="sr-only">Facebook</span>
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Instagram className="h-6 w-6" />
                 <span className="sr-only">Instagram</span>
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <XIcon />
                 <span className="sr-only">X</span>
              </Link>
            </div>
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
                <Link href="/comunidad/empleos" className="text-sm text-muted-foreground hover:text-primary">
                  Empleos
                </Link>
              </li>
              <li>
                <Link href="/comunidad/cupones" className="text-sm text-muted-foreground hover:text-primary">
                  Cupones
                </Link>
              </li>
               <li>
                <Link href="/comunidad/eventos" className="text-sm text-muted-foreground hover:text-primary">
                  Eventos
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
