
'use client';

import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Loader2, Edit, Save } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { updateProfile } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

export default function UserSettingsPage() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [user]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setDisplayName(user?.displayName || '');
  };

  const handleSave = async () => {
    if (!user || !displayName.trim()) {
      toast({
        title: 'Error',
        description: 'El nombre no puede estar vacío.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsSaving(true);
    try {
      // Actualizar en Firebase Auth
      await updateProfile(auth.currentUser!, { displayName });

      // Actualizar en Firestore
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { displayName });

      toast({
        title: '¡Perfil Actualizado!',
        description: 'Tu nombre ha sido guardado correctamente.',
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: 'Error',
        description: 'No se pudo actualizar tu perfil. Inténtalo de nuevo.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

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
           <CardTitle className="text-3xl">Perfil y Configuración</CardTitle>
           <CardDescription>Gestiona tu información personal y las preferencias de tu cuenta.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex items-center gap-6 p-4 border rounded-lg">
                <Avatar className="h-24 w-24 border-4 border-primary">
                <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'Avatar de usuario'} />
                <AvatarFallback className="text-3xl">
                    {displayName ? displayName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
                </AvatarFallback>
                </Avatar>
                 <div className="flex-grow space-y-2">
                    {isEditing ? (
                        <Input
                            className="text-2xl font-bold h-auto p-0 border-0 shadow-none focus-visible:ring-0"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            autoFocus
                        />
                    ) : (
                        <h2 className="text-2xl font-bold">{displayName || 'Usuario'}</h2>
                    )}
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                 </div>
            </div>
            
            <div className="flex justify-between items-center p-3 rounded-lg border">
                <span className="text-muted-foreground">Roles Asignados:</span>
                <div className="flex gap-2">
                    {user.roles?.map(role => (
                        <span key={role} className="px-3 py-1 text-xs font-semibold rounded-full bg-secondary text-secondary-foreground capitalize">{role}</span>
                    ))}
                </div>
            </div>
            <div className="flex justify-center pt-4 gap-4">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={handleCancel}>Cancelar</Button>
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Guardar Cambios
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={handleEdit}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar Perfil
                </Button>
              )}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
