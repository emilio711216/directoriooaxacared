
'use client';

import React from 'react';
import Link from 'next/link';
import {
  Home,
  Briefcase,
  Users,
  Building,
  Shield,
  UserCircle,
  Settings,
  Bell,
  LogOut,
  PlusCircle,
  ExternalLink,
  BookMarked,
  Loader2,
} from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import Logo from '@/components/logo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/auth-context';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';


export function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, pendingBookingsCount } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/');
  };

  // Ahora los roles se leen dinámicamente del perfil del usuario
  const roles = user?.roles || [];
  const hasAgentRole = roles.includes('agent');
  const hasMunicipalityRole = roles.includes('municipality');
  const hasAdminRole = roles.includes('admin');


  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="px-2">
            <Logo />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Dashboard">
                <Link href="/dashboard">
                  <Home />
                  <span>Dashboard</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Registrar Negocio">
                <Link href="/dashboard/registrar-negocio">
                  <PlusCircle />
                  <span>Registrar Negocio</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Mis Negocios">
                <Link href="/dashboard/mis-negocios" className="relative">
                  <BookMarked />
                  <span>Mis Negocios</span>
                   {pendingBookingsCount > 0 && (
                      <span className="absolute top-1 right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                      </span>
                    )}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Panel de Usuario">
                <Link href="/dashboard/user">
                  <UserCircle />
                  <span>Panel de Usuario</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>

            {/* Los siguientes elementos se mostrarán condicionalmente */}
            
            {hasAgentRole && (
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Panel de Agente">
                  <Link href="/dashboard/agent">
                    <Users />
                    <span>Panel de Agente</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
            {hasMunicipalityRole && (
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Panel de Municipio">
                  <Link href="/dashboard/municipality">
                    <Building />
                    <span>Panel de Municipio</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
            {hasAdminRole && (
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Panel de Admin">
                  <Link href="/dashboard/admin">
                    <Shield />
                    <span>Panel de Admin</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Configuración">
                <Link href="/dashboard/user/configuracion">
                  <Settings />
                  <span>Configuración</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:justify-end">
          <SidebarTrigger className="sm:hidden" />
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon" className="relative">
              <Bell />
               {pendingBookingsCount > 0 && (
                <span className="absolute top-2 right-2 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
               )}
              <span className="sr-only">Notificaciones</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarImage
                      src={user?.photoURL || undefined}
                      alt="Avatar de usuario"
                    />
                    <AvatarFallback>
                      {user?.displayName
                        ? user.displayName.charAt(0).toUpperCase()
                        : user?.email
                        ? user.email.charAt(0).toUpperCase()
                        : 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/" target="_blank">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    <span>Ver Sitio Público</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/user/configuracion">
                    <UserCircle className="mr-2 h-4 w-4" />
                    <span>Perfil y Configuración</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Cerrar Sesión</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <React.Suspense fallback={
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        }>
            <DashboardLayout>{children}</DashboardLayout>
        </React.Suspense>
    );
}
