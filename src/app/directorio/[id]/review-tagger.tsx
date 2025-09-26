
'use client';

import { useEffect, useState, useTransition } from 'react';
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
import { doc, onSnapshot, getDoc } from 'firebase/firestore';

type Props = { businessId: string; ownerId?: string | null; initialCounts: Record<string, number> }

export default function ReviewTagger({ businessId, ownerId, initialCounts }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [tagCounts, setTagCounts] = useState<Record<string, number>>(initialCounts || {});
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Suscripción al documento del negocio para los conteos de votos
  useEffect(() => {
    if (!businessId) return;
    const bizRef = doc(db, 'businesses', businessId);
    const unsubCounts = onSnapshot(bizRef, (snap) => {
        const data = snap.data() || {};
        setTagCounts(data.reviewTagCounts || {});
    });
    return () => unsubCounts();
  }, [businessId]);

  // Obtener el voto inicial del usuario y luego escuchar cambios
  useEffect(() => {
    let unsubVote: () => void = () => {};
    async function fetchAndListenUserVote() {
        if (!user || !businessId) {
            setUserVote(null);
            setLoading(false);
            return;
        }

        setLoading(true);
        const voteRef = doc(db, 'businesses', businessId, 'reviewTags', user.uid);
        
        try {
            // Lectura inicial
            const voteSnap = await getDoc(voteRef);
            setUserVote(voteSnap.exists() ? String(voteSnap.data()?.tagId || '') : null);

            // Suscripción a cambios
            unsubVote = onSnapshot(voteRef, (snap) => {
                setUserVote(snap.exists() ? String(snap.data()?.tagId || '') : null);
            }, (e) => console.error("Error listening to user vote", e));

        } catch (error) {
             console.error("Error fetching initial user vote", error);
        } finally {
            setLoading(false);
        }
    }

    fetchAndListenUserVote();
    return () => unsubVote();
  }, [businessId, user]);


  const handleTagClick = (tag: ReviewTag) => {
    if (!user) {
      toast({
        title: 'Inicia sesión',
        description: 'Debes iniciar sesión para dejar tu opinión.',
        variant: 'destructive',
        action: (
          <Button asChild>
            <Link href={`/acceso?redirect=/directorio/${businessId}`}>Iniciar sesión</Link>
          </Button>
        ),
      });
      return;
    }

    if (ownerId && user.uid === ownerId) {
      toast({ title: 'Acción no permitida', description: 'No puedes opinar sobre tu propio negocio.', variant: 'destructive' });
      return;
    }

    if (userVote) {
      toast({ title: 'Ya votaste', description: 'Solo puedes dejar una opinión por negocio.', variant: 'destructive' });
      return;
    }

    startTransition(async () => {
      try {
        await addReviewTag({ businessId, tagId: tag.id, userId: user.uid });
        toast({ title: '¡Gracias por tu opinión!', description: `Has votado por "${tag.label}".` });
      } catch (e: any) {
        const msg =
          e?.message?.includes('Ya has votado') ? 'Ya has votado por este negocio.' :
          e?.message?.includes('propietario') ? 'El propietario no puede votar su negocio.' :
          'No se pudo registrar tu opinión.';
        toast({ title: 'Error al votar', description: msg, variant: 'destructive' });
      }
    });
  };

  if (loading) {
    return (
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 4 }).map((_, i) => (<Skeleton key={i} className="h-10 w-32 rounded-full" />))}
      </div>
    );
  }

  const isOwner = !!ownerId && user?.uid === ownerId;

  if (!user || isOwner) {
    return (
      <div className="text-center p-4 border-2 border-dashed rounded-lg bg-secondary/30">
        <p className="text-muted-foreground">
          {isOwner
            ? 'Como propietario, no puedes dejar opiniones en tu propio negocio.'
            : <>¿Te gustó este lugar? <Link href={`/acceso?redirect=/directorio/${businessId}`} className="font-bold text-primary hover:underline">Inicia sesión</Link> para dejar tu opinión.</>}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {REVIEW_TAG_OPTIONS.map((tag) => {
        const count = tagCounts[tag.id] || 0;
        const selected = userVote === tag.id;
        const disabled = isPending || (!!userVote && !selected);

        return (
          <Button
            key={tag.id}
            variant={selected ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleTagClick(tag)}
            disabled={disabled}
            className={cn('h-auto rounded-full px-4 py-2 transition-all', selected && 'ring-2 ring-primary/80 shadow-lg', disabled && !selected && 'opacity-50')}
            title={disabled && !selected ? 'Solo puedes seleccionar una opción' : ''}
          >
            <span className="mr-2 text-lg">{tag.icon}</span>
            <span className="font-semibold">{tag.label}</span>
            {count > 0 && <Badge variant={selected ? 'secondary' : 'default'} className="ml-2 rounded-full">{count}</Badge>}
          </Button>
        );
      })}
    </div>
  );
}
