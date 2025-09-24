
'use client';

import Link from 'next/link';
import {
  Menu,
  UserCircle,
  Search,
  Briefcase,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  Bell,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetClose,
  SheetTrigger,
  SheetHeader,
} from '@/components/ui/sheet';
import Logo from './logo';
import SmartSearch from './smart-search';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/auth-context';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { cn } from '@/lib/utils';

export default function Header() {
  const { user, pendingBookingsCount } = useAuth();
  const router = useRouter();

  const mainNavLinks = [
    { href: '/', label: 'Inicio' },
    { href: '/directorio', label: 'Directorio' },
    { href: '/planes', label: 'Planes' },
    { href: '#', label: 'Emergencias' },
  ];

  const uneteOptions = [
    'Conviértete en agente',
    'Consume Local',
    'Sé un municipio aliado',
    'Únete como organización',
  ].sort();

  const oportunidadesOptions = ['Autos', 'Bienes Raices', 'Otros'].sort();

  const comunidadOptions = [
      {label: 'Empleos', href: '/comunidad/empleos'},
      {label: 'Cupones', href: '/comunidad/cupones'},
      {label: 'Eventos', href: '/comunidad/eventos'},
  ].sort((a,b) => a.label.localeCompare(b.label));

  const sabiasQueOptions = ['Programas Sociales', 'Escuelas', 'Otros'].sort();

  const [showSearch, setShowSearch] = useState(false);

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2 md:gap-4">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle>
                  <Logo />
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Navegación principal del sitio
                </SheetDescription>
              </SheetHeader>

              <nav className="mt-6 flex flex-col space-y-2">
                {mainNavLinks.map((link) => (
                  <SheetClose asChild key={link.label}>
                    <Link
                      href={link.href}
                      className="rounded-md px-3 py-2 text-lg font-medium text-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
                 <div className="border-t pt-4 mt-4 space-y-2">
                  {user ? (
                    <>
                       <SheetClose asChild>
                        <Link href="/dashboard" className="flex items-center gap-2 rounded-md px-3 py-2 text-lg font-medium text-foreground hover:bg-accent hover:text-accent-foreground">
                          <LayoutDashboard />
                          <span>Dashboard</span>
                        </Link>
                      </SheetClose>
                       <SheetClose asChild>
                        <button onClick={handleSignOut} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-lg font-medium text-destructive hover:bg-destructive/10">
                          <LogOut />
                          <span>Cerrar Sesión</span>
                        </button>
                      </SheetClose>
                    </>
                  ) : (
                    <>
                       <SheetClose asChild>
                        <Link href="/acceso" className="flex items-center gap-2 rounded-md px-3 py-2 text-lg font-medium text-foreground hover:bg-accent hover:text-accent-foreground">
                          <UserCircle />
                          <span>Iniciar Sesión</span>
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                         <Link href="/dashboard/registrar-negocio" className="flex items-center gap-2 rounded-md px-3 py-2 text-lg font-medium text-foreground hover:bg-accent hover:text-accent-foreground">
                           <Briefcase />
                           <span>Registrar Negocio</span>
                         </Link>
                      </SheetClose>
                    </>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
          <Logo />
        </div>

        <nav className="hidden items-center gap-6 text-sm md:flex">
          <Link
            href="/"
            className="font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Inicio
          </Link>
          <Link
            href="/directorio"
            className="font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Directorio
          </Link>
          <Link
            href="/planes"
            className="font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Planes
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="link"
                className="flex items-center gap-1 p-0 font-medium text-muted-foreground transition-colors hover:text-primary hover:no-underline"
              >
                Únete
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {uneteOptions.map((option) => (
                <DropdownMenuItem key={option} asChild>
                  <Link href="#">{option}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="link"
                className="flex items-center gap-1 p-0 font-medium text-muted-foreground transition-colors hover:text-primary hover:no-underline"
              >
                Comunidad
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {comunidadOptions.map((option) => (
                <DropdownMenuItem key={option.label} asChild>
                  <Link href={option.href}>{option.label}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="link"
                className="flex items-center gap-1 p-0 font-medium text-muted-foreground transition-colors hover:text-primary hover:no-underline"
              >
                Oportunidades
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {oportunidadesOptions.map((option) => (
                <DropdownMenuItem key={option} asChild>
                  <Link href="#">{option}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="link"
                className="flex items-center gap-1 p-0 font-medium text-muted-foreground transition-colors hover:text-primary hover:no-underline"
              >
                ¿Sabías que?
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {sabiasQueOptions.map((option) => (
                <DropdownMenuItem key={option} asChild>
                  <Link href="#">{option}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Link
            href="#"
            className="font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Emergencias
          </Link>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <Sheet open={showSearch} onOpenChange={setShowSearch}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Search />
                <span className="sr-only">Buscar</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="top" className="p-4">
              <SheetHeader>
                <SheetTitle className="sr-only">Búsqueda</SheetTitle>
                <SheetDescription className="sr-only">
                  Realiza una búsqueda en el sitio.
                </SheetDescription>
              </SheetHeader>
              <div className="container mx-auto">
                <SmartSearch />
              </div>
            </SheetContent>
          </Sheet>

            <Button variant="ghost" size="icon" asChild>
                <Link href={user ? "/dashboard" : "/acceso"}>
                    <Bell />
                    {user && pendingBookingsCount > 0 && (
                        <span className="absolute top-2 right-2 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                        </span>
                    )}
                    <span className="sr-only">Notificaciones</span>
                </Link>
            </Button>

          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-8 w-8 rounded-full"
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage
                        src={user.photoURL || undefined}
                        alt={user.displayName || user.email || 'Usuario'}
                      />
                      <AvatarFallback>
                        {user.displayName
                          ? user.displayName.charAt(0).toUpperCase()
                          : user.email
                          ? user.email.charAt(0).toUpperCase()
                          : 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>
                    <p>Mi Cuenta</p>
                    <p className="text-xs font-normal text-muted-foreground">
                      {user.displayName || user.email}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Cerrar Sesión</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button asChild>
                  <Link href="/acceso">
                    <UserCircle />
                    <span>Iniciar Sesión</span>
                  </Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/dashboard/registrar-negocio">
                    <Briefcase />
                    <span>Registrar Negocio</span>
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
