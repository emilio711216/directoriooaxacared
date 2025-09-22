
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
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

const formSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
    email: z.string().email({ message: 'Por favor, introduce un email válido.' }),
    password: z
      .string()
      .min(6, { message: 'La contraseña debe tener al menos 6 caracteres.' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

// Función para crear el perfil del usuario en Firestore si no existe
const createUserProfileDocument = async (user: User, additionalData: { displayName?: string } = {}) => {
  if (!user) return;
  const userRef = doc(db, 'users', user.uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    const { email, photoURL } = user;
    const displayName = additionalData.displayName || user.displayName;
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
      // No relanzamos el error para permitir que el flujo de UI continúe si es posible
    }
  }
};

export default function RegisterForm() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      // 1. Crear usuario en Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      const user = userCredential.user;
      
      // 2. Actualizar perfil de Auth (nombre)
      await updateProfile(user, { displayName: values.name });
      
      // 3. Crear documento en Firestore y esperar a que se complete
      await createUserProfileDocument(user, { displayName: values.name });

      // 4. Mostrar notificación y redirigir
      toast({
        title: 'Registro Exitoso',
        description: '¡Tu cuenta ha sido creada con éxito!',
      });
      router.push(decodeURIComponent(redirectUrl));

    } catch (error: any) {
      console.error("Registration error:", error.code, error.message);
      let description = 'Ocurrió un error inesperado.';
      if (error.code) {
        switch (error.code) {
            case 'auth/email-already-in-use':
                description = 'Este correo electrónico ya está en uso. Por favor, inicia sesión o usa otro correo.';
                break;
            case 'permission-denied':
                description = `Error de permisos. No se pudo crear tu perfil. Revisa las reglas de seguridad de Firestore. (${error.code})`;
                break;
            default:
                description = `Ocurrió un error: ${error.message} (${error.code})`
        }
      }
      toast({
        title: 'Error en el Registro',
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
      
      // 2. Crear documento en Firestore (si no existe) y esperar
      await createUserProfileDocument(userCredential.user);
      
      // 3. Mostrar notificación y redirigir
      toast({
        title: 'Registro Exitoso',
        description: '¡Tu cuenta ha sido creada con éxito!',
      });
      router.push(decodeURIComponent(redirectUrl));

    } catch (error: any) {
      console.error("Google Sign-in error:", error.code, error.message);
      let description = 'Ocurrió un error inesperado.';
      if (error.code) {
        switch (error.code) {
             case 'permission-denied':
                description = `Error de permisos. No se pudo crear tu perfil. Revisa las reglas de seguridad de Firestore. (${error.code})`;
                break;
            default:
                 description = `No se pudo registrar con Google. ${error.message} (${error.code})`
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
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Tu nombre completo"
                    {...field}
                    autoComplete="name"
                    disabled={loading || googleLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
                    autoComplete="new-password"
                    disabled={loading || googleLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirmar Contraseña</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    {...field}
                    autoComplete="new-password"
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
          Crear Cuenta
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
