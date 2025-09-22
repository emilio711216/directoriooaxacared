
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  email: z.string().email({ message: 'Por favor, introduce un email válido.' }),
  password: z
    .string()
    .min(6, { message: 'La contraseña debe tener al menos 6 caracteres.' }),
});

// Función para crear el perfil del usuario en Firestore si no existe
const createUserProfileDocument = async (user: User) => {
  if (!user) return;
  const userRef = doc(db, 'users', user.uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    const { email, displayName, photoURL } = user;
    try {
      await setDoc(userRef, {
        uid: user.uid,
        email,
        displayName,
        photoURL: photoURL || null,
        roles: ['user'], // Rol inicial por defecto
        createdAt: serverTimestamp(),
      }, { merge: true });
    } catch (error: any) {
      console.error("Error creating user document:", error.code, error.message);
      // Re-throw the error to be caught by the calling function
      throw error;
    }
  }
};


export default function LoginForm() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      // 1. Iniciar sesión
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      
      // 2. Asegurarse de que el perfil exista en Firestore y esperar a que termine
      await createUserProfileDocument(userCredential.user);
      
      // 3. Notificar y redirigir
      toast({
        title: 'Inicio de Sesión Exitoso',
        description: '¡Bienvenido de nuevo!',
      });
      router.push(decodeURIComponent(redirectUrl));

    } catch (error: any) {
      console.error("Login error:", error.code, error.message);
      let description = 'Ocurrió un error inesperado.';
      if (error.code) {
        switch (error.code) {
            case 'auth/invalid-credential':
                description = 'Credenciales incorrectas. Por favor, inténtalo de nuevo.';
                break;
            case 'permission-denied':
                description = `Error de permisos. No se pudo crear/verificar tu perfil. Revisa las reglas de seguridad de Firestore. (${error.code})`;
                break;
            default:
                 description = `Ocurrió un error: ${error.message} (${error.code})`
        }
      }
      toast({
        title: 'Error al Iniciar Sesión',
        description,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      // 1. Iniciar sesión con Google
      const userCredential = await signInWithPopup(auth, provider);
      
      // 2. Asegurarse de que el perfil exista en Firestore y esperar
      await createUserProfileDocument(userCredential.user);
      
      // 3. Notificar y redirigir
      toast({
        title: 'Inicio de Sesión Exitoso',
        description: '¡Bienvenido!',
      });
      router.push(decodeURIComponent(redirectUrl));

    } catch (error: any) {
      console.error("Google Sign-in error:", error.code, error.message);
       let description = 'Ocurrió un error inesperado.';
      if (error.code) {
        switch (error.code) {
             case 'permission-denied':
                description = `Error de permisos. No se pudo crear/verificar tu perfil. Revisa las reglas de seguridad de Firestore. (${error.code})`;
                break;
            default:
                 description = `No se pudo iniciar sesión con Google. ${error.message} (${error.code})`
        }
      }
      toast({
        title: 'Error con Google',
        description,
        variant: 'destructive',
      });
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="tu@email.com"
                    {...field}
                    autoComplete="email"
                    disabled={loading || googleLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contraseña</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    {...field}
                    autoComplete="current-password"
                    disabled={loading || googleLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full" disabled={loading || googleLoading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Iniciar Sesión
        </Button>
        <div className="relative">
          <Separator />
          <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-sm text-muted-foreground">
            O
          </p>
        </div>
        <Button
          variant="outline"
          className="w-full"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading || googleLoading}
        >
          {googleLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Continuar con Google
        </Button>
      </form>
    </Form>
  );
}
