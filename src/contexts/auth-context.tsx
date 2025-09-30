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
  pendingBookingsCount: number;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Función para llamar a la API de sesión
async function setSessionCookie(idToken: string) {
  await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
}

// Función para llamar a la API de logout
async function clearSessionCookie(uid?: string) {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid }),
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingBookingsCount, setPendingBookingsCount] = useState(0);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Usuario ha iniciado sesión. Obtiene el perfil y establece la cookie.
        const userRef = doc(db, 'users', firebaseUser.uid);
        try {
          const userDoc = await getDoc(userRef);
          const roles = userDoc.exists() ? userDoc.data().roles || ['user'] : ['user'];
          
          const userWithRoles = firebaseUser as UserProfile;
          userWithRoles.roles = roles;

          setUser(userWithRoles);

          const idToken = await firebaseUser.getIdToken(true);
          await setSessionCookie(idToken);

        } catch (error) {
          console.error("Error fetching user profile:", error);
          const userWithRoles = firebaseUser as UserProfile;
          userWithRoles.roles = ['user'];
          setUser(userWithRoles);
        } finally {
            setLoading(false);
        }
        
      } else {
        // Usuario ha cerrado sesión. Limpia el estado y la cookie.
        const uidToRevoke = user?.uid; // Capturamos el UID antes de limpiar el estado
        setUser(null);
        setPendingBookingsCount(0);
        setLoading(false);
        await clearSessionCookie(uidToRevoke);
      }
    });

    return () => unsubscribeAuth();
  }, [user]); // Dependemos de user para obtener el UID al hacer logout
  
  useEffect(() => {
      if (!user) {
        setPendingBookingsCount(0);
        return;
      }
      
      const bookingsQuery = query(
          collectionGroup(db, 'bookings'), 
          where('businessOwnerId', '==', user.uid),
          where('status', '==', 'pending')
      );

      const unsubscribeBookings = onSnapshot(bookingsQuery, (snapshot) => {
          setPendingBookingsCount(snapshot.size);
      }, (error) => {
          console.error("Error fetching pending bookings:", error);
          setPendingBookingsCount(0);
      });

      return () => unsubscribeBookings();

  }, [user]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading, pendingBookingsCount }}>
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
