
'use client';

import { useState, useEffect, useTransition } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { REVIEW_TAG_OPTIONS } from '@/lib/data/review-tags';
import type { ReviewTag } from '@/schemas/review-tags.schema';
import { getReviewTagCounts, addReviewTag } from '@/ai/flows/manage-review-tags';
import { cn } from '@/lib/utils';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';


interface ReviewTaggerProps {
  businessId: string;
  ownerId?: string | null;
}

export default function ReviewTagger({ businessId, ownerId }: ReviewTaggerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [tagCounts, setTagCounts] = useState<Record<string, number>>({});
  const [userVotes, setUserVotes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch initial counts
  useEffect(() => {
    async function fetchCounts() {
      try {
        const counts = await getReviewTagCounts({ businessId });
        setTagCounts(counts);
      } catch (error) {
        console.error('Error fetching tag counts:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchCounts();
  }, [businessId]);

  // Listen for user's votes in real-time
  useEffect(() => {
    if (!user) {
      setUserVotes([]);
      return;
    }
    const q = query(
      collection(db, 'businesses', businessId, 'reviewTags'),
      where('userId', '==', user.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const votes = snapshot.docs.map((doc) => doc.data().tagId);
      setUserVotes(votes);
    });
    return () => unsubscribe();
  }, [businessId, user]);


  const handleTagClick = (tag: ReviewTag) => {
    if (!user) {
      toast({
        title: 'Inicia Sesión',
        description: 'Debes iniciar sesión para dejar tu opinión.',
        variant: 'destructive',
        action: <Button asChild><Link href={`/acceso?redirect=/directorio/${businessId}`}>Iniciar Sesión</Link></Button>
      });
      return;
    }
    
    if (user.uid === ownerId) {
       toast({
        title: 'Acción no permitida',
        description: 'No puedes opinar sobre tu propio negocio.',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
        // Optimistic UI Update
        const originalCounts = { ...tagCounts };
        const originalVotes = [...userVotes];
        
        const isSelected = userVotes.includes(tag.id);
        
        setTagCounts(prev => ({
            ...prev,
            [tag.id]: (prev[tag.id] || 0) + (isSelected ? -1 : 1)
        }));
        setUserVotes(prev => isSelected ? prev.filter(v => v !== tag.id) : [...prev, tag.id]);

        try {
            const result = await addReviewTag({
                businessId,
                tagId: tag.id,
                userId: user.uid,
            });

             toast({
                title: '¡Gracias por tu opinión!',
                description: `Has ${result.action === 'added' ? 'agregado' : 'quitado'} la etiqueta "${tag.label}".`,
            });
            
        } catch (error) {
            console.error('Error adding tag:', error);
            // Revert optimistic update on error
            setTagCounts(originalCounts);
            setUserVotes(originalVotes);
            toast({
                title: 'Error',
                description: 'No se pudo registrar tu opinión. Inténtalo de nuevo.',
                variant: 'destructive',
            });
        }
    });
  };

  if (loading) {
    return (
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-32 rounded-full" />
        ))}
      </div>
    );
  }

  const isOwner = user?.uid === ownerId;

  if (!user || isOwner) {
    return (
      <div className="text-center p-4 border-2 border-dashed rounded-lg bg-secondary/30">
        <p className="text-muted-foreground">
          {isOwner 
           ? "Como propietario, no puedes dejar opiniones en tu propio negocio."
           : <>¿Te gustó este lugar?{' '}
              <Link href={`/acceso?redirect=/directorio/${businessId}`} className="font-bold text-primary hover:underline">
                Inicia sesión
              </Link>{' '}
              para dejar tu opinión.</>
          }
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {REVIEW_TAG_OPTIONS.map((tag) => {
        const count = tagCounts[tag.id] || 0;
        const isSelected = userVotes.includes(tag.id);
        return (
          <Button
            key={tag.id}
            variant={isSelected ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleTagClick(tag)}
            disabled={isPending}
            className={cn(
                "h-auto rounded-full transition-all px-4 py-2",
                isSelected && "ring-2 ring-primary/80 shadow-lg"
            )}
          >
            <span className="mr-2 text-lg">{tag.icon}</span>
            <span className="font-semibold">{tag.label}</span>
            {count > 0 && (
              <Badge variant={isSelected ? "secondary" : "default"} className="ml-2 rounded-full">
                {count}
              </Badge>
            )}
          </Button>
        );
      })}
    </div>
  );
}

    