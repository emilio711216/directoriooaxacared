'use client';

import Link from 'next/link';
import { Menu, UserCircle, Search, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';
import Logo from './logo';
import SmartSearch from './smart-search';
import { useState } from 'react';

export default function Header() {
  const topNavLinks = [
    { href: '/login', label: 'Iniciar Sesión', icon: UserCircle },
    {
      href: '/register-business',
      label: 'Registrar Negocio',
      icon: Briefcase,
    },
  ];

  const mainNavLinks = [
    { href: '/', label: 'INICIO' },
    { href: '#', label: 'DIRECTORIO' },
    { href: '#', label: 'PLANES' },
    { href: '#', label: 'UNETE' },
    { href: '#', label: 'SERVICIOS' },
    { href: '#', label: 'OPORTUNIDADES' },
    { href: '#', label: 'EMERGENCIAS' },
  ];

  const [showSearch, setShowSearch] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <div className="hidden md:flex">
            <Logo />
          </div>
          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <div className="py-4">
                  <Logo />
                </div>
                <nav className="flex flex-col space-y-2">
                  {[...mainNavLinks, ...topNavLinks].map((link) => (
                    <SheetClose asChild key={link.label}>
                      <Link
                        href={link.href}
                        className="rounded-md px-3 py-2 text-lg font-medium text-foreground hover:bg-accent hover:text-accent-foreground"
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center md:hidden">
          <Logo />
        </div>

        <div className="hidden flex-1 justify-center px-4 md:flex">
          <div className="w-full max-w-lg">
            <SmartSearch />
          </div>
        </div>

        <div className="flex items-center justify-end space-x-2">
          <div className="md:hidden">
            <Sheet open={showSearch} onOpenChange={setShowSearch}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Search />
                </Button>
              </SheetTrigger>
              <SheetContent side="top" className="p-4">
                <div className="w-full">
                  <SmartSearch />
                </div>
              </SheetContent>
            </Sheet>
          </div>
          <div className="hidden items-center space-x-2 md:flex">
            <Button asChild>
              <Link href="#">
                <UserCircle />
                <span>Iniciar Sesión</span>
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="#">
                <Briefcase />
                <span>Registrar Negocio</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <nav className="hidden border-t bg-background md:block">
        <div className="container mx-auto flex items-center justify-center px-4">
          <div className="flex items-center space-x-6">
            {mainNavLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
