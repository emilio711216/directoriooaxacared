
import { collectionGroup, getDocs, query, where, orderBy, Timestamp, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Building, MapPin, ExternalLink, Globe } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

// Helper para convertir Timestamps de forma segura
const convertTimestamp = (timestamp: any) => {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    // Si ya es un objeto Date (por si acaso), lo retornamos
    if (timestamp instanceof Date) {
        return timestamp;
    }
    // Fallback por si el dato no es un Timestamp válido
    return new Date(); 
};

async function getAllJobs() {
    const jobsQuery = query(
        collectionGroup(db, 'jobs'), 
        where('status', '==', 'active'),
        orderBy('createdAt', 'desc')
    );

    const jobsSnapshot = await getDocs(jobsQuery);
    const jobs = [];

    for (const jobDoc of jobsSnapshot.docs) {
        const jobData = jobDoc.data();
        const businessRef = jobDoc.ref.parent.parent;

        if (businessRef) {
            const businessSnap = await getDoc(businessRef);
            if (businessSnap.exists()) {
                const businessData = businessSnap.data();
                jobs.push({
                    id: jobDoc.id,
                    ...jobData,
                    businessName: businessData.businessName || 'Nombre no disponible',
                    businessLogo: businessData.logoUrl || null,
                    businessId: businessRef.id,
                    createdAt: jobData.createdAt ? convertTimestamp(jobData.createdAt) : new Date(),
                });
            }
        }
    }

    return jobs;
}

export default async function JobsPage() {
    const jobs = await getAllJobs();

    return (
        <div className="container mx-auto px-4 py-12">
            <Card className="mb-8 bg-gradient-to-r from-primary/10 to-transparent border-l-4 border-primary">
                <CardHeader className="text-center">
                    <div className="flex items-center justify-center gap-4">
                        <Briefcase className="h-10 w-10 text-primary" />
                        <div>
                             <CardTitle className="text-3xl font-headline">Bolsa de Trabajo de la Comunidad</CardTitle>
                            <CardDescription className="text-lg">Encuentra oportunidades de empleo en negocios locales de Oaxaca.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            <div className="space-y-6">
                {jobs.length > 0 ? jobs.map((job: any) => (
                    <Card key={job.id} id={job.id} className="hover:shadow-md transition-shadow duration-200">
                        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                           <div className="md:col-span-3 flex items-start gap-4">
                                {job.businessLogo && (
                                    <div className="relative h-16 w-16 rounded-md overflow-hidden flex-shrink-0 hidden sm:block">
                                        <Image src={job.businessLogo} alt={`Logo de ${job.businessName || 'negocio'}`} fill className="object-cover" />
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-xl font-semibold hover:text-primary">
                                        <Link href={`/directorio/${job.businessId}`}>{job.title || 'Puesto no especificado'}</Link>
                                    </h3>
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                                        <Building size={14} />
                                        <span>{job.businessName || 'Negocio no disponible'}</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {job.jobType && <Badge variant="secondary" className="capitalize">{job.jobType.replace('-', ' ')}</Badge>}
                                        {job.salary && <Badge variant="outline">{job.salary}</Badge>}
                                    </div>
                                </div>
                           </div>
                           <div className="md:col-span-1 flex flex-col items-start md:items-end gap-2">
                             <Button asChild>
                                 <Link href={`/directorio/${job.businessId}#Empleos`}>Ver Negocio <ExternalLink className="ml-2 h-4 w-4"/></Link>
                             </Button>
                             {job.createdAt && 
                                <p className="text-xs text-muted-foreground mt-2">Publicado {formatDistanceToNow(job.createdAt, { addSuffix: true, locale: es })}</p>
                             }
                           </div>
                        </CardContent>
                    </Card>
                )) : (
                    <div className="text-center py-16 border rounded-lg">
                        <Globe className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-semibold">No hay vacantes disponibles</h3>
                        <p className="mt-2 text-sm text-muted-foreground">Por el momento no hay empleos publicados. ¡Vuelve a revisar pronto!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
