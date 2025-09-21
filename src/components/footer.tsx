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
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Categorías
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Municipios
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Blog
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-headline font-semibold text-foreground">
              Sobre Nosotros
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Nuestra Misión
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Contacto
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Anúnciate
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
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
                  Términos de Servicio
                </Link>
              </li>
              <li>
                <Link href="#" className="text-sm text-muted-foreground hover:text-primary">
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
