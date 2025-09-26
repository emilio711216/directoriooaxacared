'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, doc, getDoc } from 'firebase/firestore';
import { Review } from '@/types/review';
import { Business } from '@/types/business';
import { Loader2, ArrowLeft, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function BusinessReviewsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const businessId = params.id as string;

  const [business, setBusiness] = useState<Business | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (!businessId) {
      router.push('/dashboard/mis-negocios');
      return;
    }

    const fetchReviewData = async () => {
      try {
        // Fetch business to ensure user is owner
        const businessDocRef = doc(db, 'businesses', businessId);
        const businessSnap = await getDoc(businessDocRef);

        if (businessSnap.exists() && businessSnap.data().ownerId === user.uid) {
          setBusiness({ id: businessSnap.id, ...businessSnap.data() } as Business);

          // Fetch reviews
          const reviewsQuery = query(
            collection(db, 'reviews'),
            where('businessId', '==', businessId),
            orderBy('createdAt', 'desc')
          );
          const reviewsSnap = await getDocs(reviewsQuery);
          setReviews(reviewsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
        } else {
          // If not owner, redirect
          router.push('/dashboard/mis-negocios');
        }
      } catch (error) {
        console.error("Error fetching reviews:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviewData();
  }, [user, authLoading, businessId, router]);

  if (loading || authLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!business) {
    return <div className="text-center py-12">No se encontró el negocio o no tienes permiso para verlo.</div>;
  }

  return (
    <div className="space-y-6">
      <Button variant="outline" asChild>
          <Link href={`/dashboard/mis-negocios/${businessId}`}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Volver al Panel
          </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Opiniones de {business.name}</CardTitle>
          <CardDescription>Aquí puedes ver lo que tus clientes dicen de tu negocio.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Aún no has recibido ninguna opinión.</p>
          ) : (
            reviews.map(review => (
              <Card key={review.id}>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-lg">{review.userName || 'Anónimo'}</CardTitle>
                        <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`h-5 w-5 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`} />
                            ))}
                        </div>
                    </div>
                    <CardDescription>
                        {new Date(review.createdAt.seconds * 1000).toLocaleDateString()}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                  <p>{review.comment}</p>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
