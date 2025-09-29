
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingBookingsCount, setPendingBookingsCount] = useState(0);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Usuario ha iniciado sesión. Primero, obtenemos el perfil de Firestore.
        const userRef = doc(db, 'users', firebaseUser.uid);
        try {
          const userDoc = await getDoc(userRef);
          const roles = userDoc.exists() ? userDoc.data().roles || ['user'] : ['user'];
          
          // Asigna los roles al objeto de usuario de Firebase directamente.
          // Esto preserva métodos como getIdToken().
          const userWithRoles = firebaseUser as UserProfile;
          userWithRoles.roles = roles;

          setUser(userWithRoles);

        } catch (error) {
          console.error("Error fetching user profile:", error);
          // Si hay un error, asignamos un rol por defecto y lo añadimos al objeto.
          const userWithRoles = firebaseUser as UserProfile;
          userWithRoles.roles = ['user'];
          setUser(userWithRoles);
        } finally {
            setLoading(false);
        }
        
      } else {
        // Usuario ha cerrado sesión
        setUser(null);
        setPendingBookingsCount(0);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);
  
  useEffect(() => {
      if (!user) {
        setPendingBookingsCount(0);
        return;
      }
      
      // Escuchar nuevas citas pendientes en tiempo real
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
