
'use client';

import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function UserProfilePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p>No se pudo cargar la información del usuario. Por favor, intenta iniciar sesión de nuevo.</p>
          <Button asChild className="mt-4">
            <Link href="/acceso">Iniciar Sesión</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Avatar className="h-24 w-24 border-4 border-primary">
              <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'Avatar de usuario'} />
              <AvatarFallback className="text-3xl">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
          <CardTitle className="text-3xl">{user.displayName || 'Usuario'}</CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 rounded-lg border">
                <span className="text-muted-foreground">Roles Asignados:</span>
                <div className="flex gap-2">
                    {user.roles?.map(role => (
                        <span key={role} className="px-3 py-1 text-xs font-semibold rounded-full bg-secondary text-secondary-foreground capitalize">{role}</span>
                    ))}
                </div>
            </div>
            <div className="flex justify-center pt-4">
                <Button variant="outline">Editar Perfil (Próximamente)</Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
