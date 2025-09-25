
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
import { addReviewTag } from '@/ai/flows/manage-review-tags';
import { cn } from '@/lib/utils';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';


interface ReviewTaggerProps {
  businessId: string;
  ownerId?: string | null;
}

export default function ReviewTagger({ businessId, ownerId }: ReviewTaggerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [tagCounts, setTagCounts] = useState<Record<string, number>>({});
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch initial counts and listen for real-time updates on all tags
  useEffect(() => {
    if (!businessId) return;
    const q = collection(db, 'businesses', businessId, 'reviewTags');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const counts: Record<string, number> = {};
      snapshot.forEach((doc) => {
        const tagId = doc.data().tagId;
        if (tagId) {
          counts[tagId] = (counts[tagId] || 0) + 1;
        }
      });
      setTagCounts(counts);
      if (loading) setLoading(false);
    }, (error) => {
      console.error("Error fetching tag counts:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [businessId, loading]);


  // Check if the current user has already voted
  useEffect(() => {
    if (!user || !businessId) {
      setUserVote(null);
      return;
    }
    const docRef = doc(db, 'businesses', businessId, 'reviewTags', user.uid);
    
    // We can use a snapshot listener here as well if we want real-time feedback
    // in case the vote is cast from another tab/device.
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            setUserVote(docSnap.data().tagId);
        } else {
            setUserVote(null);
        }
    }, e => console.error("Error checking user vote", e));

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

    if (userVote) {
         toast({
            title: 'Ya has votado',
            description: 'Solo puedes dejar una opinión por negocio. Esta función se ampliará en el futuro.',
            variant: 'destructive',
        });
        return;
    }

    startTransition(async () => {
        // Optimistic UI Update
        setUserVote(tag.id);
        setTagCounts(prev => ({...prev, [tag.id]: (prev[tag.id] || 0) + 1 }));

        try {
            // Firestore rules now enforce that the doc ID is the user's UID and it doesn't exist.
            const voteRef = doc(db, 'businesses', businessId, 'reviewTags', user.uid);
            await setDoc(voteRef, {
                tagId: tag.id,
                userId: user.uid,
                createdAt: serverTimestamp(),
            });

             toast({
                title: '¡Gracias por tu opinión!',
                description: `Has votado por "${tag.label}".`,
            });
            
        } catch (error: any) {
            console.error('Error adding tag:', error);
            // Revert optimistic UI
            setUserVote(null);
            setTagCounts(prev => ({...prev, [tag.id]: (prev[tag.id] || 1) - 1 }));

            let description = 'No se pudo registrar tu opinión.';
            if (error.code === 'permission-denied') {
                description = 'Ya has votado por este negocio o no tienes permisos.';
            }

            toast({
                title: 'Error al votar',
                description: description,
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

  const renderContent = () => {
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
            const isSelected = userVote === tag.id;
            const isDisabled = isPending || (!!userVote && !isSelected);

            return (
            <Button
                key={tag.id}
                variant={isSelected ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleTagClick(tag)}
                disabled={isDisabled}
                className={cn(
                    "h-auto rounded-full transition-all px-4 py-2",
                    isSelected && "ring-2 ring-primary/80 shadow-lg",
                    isDisabled && !isSelected && "opacity-50"
                )}
                title={isDisabled && !isSelected ? "Solo puedes seleccionar una opción" : ""}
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

  return renderContent();
}
