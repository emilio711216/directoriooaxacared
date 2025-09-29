
'use client';

import { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy, DocumentData } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/auth-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, PlusCircle, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Job } from '@/types/job';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ManageJobsPage() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const businessId = params.id as string;
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !businessId) {
        setLoading(false);
        return;
    };

    const fetchJobs = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, `businesses/${businessId}/jobs`), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const businessJobs = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
        } as Job));
        setJobs(businessJobs);
      } catch (error) {
        console.error("Error fetching jobs: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [user, businessId]);

  if (loading || authLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Gestionar Empleos</h1>
            <p className="text-muted-foreground">Administra las vacantes de empleo de tu negocio.</p>
        </div>
         <Button asChild>
            <Link href={`/dashboard/mis-negocios/${businessId}/empleos/crear`}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Publicar Vacante
            </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mis Vacantes</CardTitle>
          <CardDescription>
            Listado de todas las ofertas de empleo que has publicado para este negocio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {jobs.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <h3 className="text-xl font-semibold">No tienes vacantes publicadas</h3>
              <p className="mt-2">¡Publica una nueva vacante para encontrar al mejor talento!</p>
            </div>
          ) : (
            <div className="space-y-4">
                {jobs.map(job => (
                    <Card key={job.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4">
                        <div className="flex-grow mb-4 sm:mb-0">
                            <h4 className="font-semibold text-lg">{job.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                <Badge variant={job.status === 'active' ? 'secondary' : 'outline'}>{job.status}</Badge>
                                <span>Publicado {formatDistanceToNow(job.createdAt, { addSuffix: true, locale: es })}</span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <Button variant="outline" size="sm" asChild>
                                <Link href={`/dashboard/mis-negocios/${businessId}/empleos/${job.id}/editar`}>
                                    <Edit className="mr-2 h-4 w-4"/>
                                    Editar
                                </Link>
                            </Button>
                             <Button variant="destructive" size="sm">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Archivar
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
