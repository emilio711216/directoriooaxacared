'use client';

import Link from 'next/link';
import { Menu, UserCircle, Search } from 'lucide-react';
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
  const navLinks = [
    { href: '#', label: 'Directorio' },
    { href: '#', label: 'Sobre Nosotros' },
    { href: '#', label: 'Contacto' },
  ];
  const [showSearch, setShowSearch] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center px-4">
        <div className="mr-4 hidden md:flex">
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
                {navLinks.map((link) => (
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

        <div className="flex flex-1 items-center justify-center md:hidden">
          <Logo />
        </div>

        <div className="hidden flex-1 justify-center md:flex">
          <div className="w-full max-w-md">
            <SmartSearch />
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center space-x-4 md:flex lg:space-x-6">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end space-x-2 pl-4">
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
          <Button asChild variant="ghost" size="icon">
            <Link href="/dashboard">
              <UserCircle />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
