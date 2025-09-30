
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, collectionGroup, query, where, onSnapshot } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

// Definimos un tipo para el usuario que incluye los roles
export interface UserProfile extends User {
  roles?: string[];
}

type AuthContextType = {
  user: UserProfile | null;
  loading: boolean;
  sessionReady: boolean; // <-- Nueva bandera de estado
  pendingBookingsCount: number;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Función para llamar a la API de sesión
async function setSessionCookie(idToken: string) {
  try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ idToken }),
      });
      if (!res.ok) {
          const errorData = await res.json().catch(() => ({ error: 'Error desconocido' }));
          throw new Error(errorData.error || 'No se pudo crear la cookie de sesión');
      }
  } catch (error) {
      console.error("Error setting session cookie:", error);
      // No relanzamos el error para no romper el flujo principal del cliente
  }
}

// Función para llamar a la API de logout
async function clearSessionCookie(uid?: string) {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ uid }),
    });
  } catch (error) {
      console.error("Error clearing session cookie:", error);
      // No lanzamos error para no interrumpir el logout del cliente
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionReady, setSessionReady] = useState(false);
  const [pendingBookingsCount, setPendingBookingsCount] = useState(0);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      try {
          if (firebaseUser) {
            // Usuario ha iniciado sesión.
            const userRef = doc(db, 'users', firebaseUser.uid);
            const userDoc = await getDoc(userRef);
            const roles = userDoc.exists() ? userDoc.data().roles || ['user'] : ['user'];
            
            const userWithRoles = firebaseUser as UserProfile;
            userWithRoles.roles = roles;

            setUser(userWithRoles);
            
            // Esperar a que la cookie de sesión del servidor se cree
            await setSessionCookie(await firebaseUser.getIdToken(true));

          } else {
            // Usuario ha cerrado sesión.
            const uidToRevoke = user?.uid;
            setUser(null);
            setPendingBookingsCount(0);
            await clearSessionCookie(uidToRevoke);
          }
      } catch (error) {
          console.error("Auth context error:", error);
          setUser(null);
          setPendingBookingsCount(0);
      } finally {
          setSessionReady(true);
          setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);
  
  useEffect(() => {
      if (!user || !sessionReady) {
        setPendingBookingsCount(0);
        return;
      }
  }, [user, sessionReady]);

  if (loading && !sessionReady) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-4">Iniciando sesión...</span>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading, sessionReady, pendingBookingsCount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
