
'use client';

import { collectionGroup, getDocs, query, where, orderBy, Timestamp, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Building, MapPin, ExternalLink, Globe, Info, Clock, AlignLeft, CheckSquare, Handshake } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow, format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { jobBenefitsOptions } from '@/schemas/job.schema';

// Helper para convertir Timestamps de forma segura
const convertTimestamp = (timestamp: any) => {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    if (timestamp instanceof Date) {
        return timestamp;
    }
    return new Date(); 
};

// Se mueve la obtención de datos a un hook de cliente
function useJobs() {
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function getAllJobs() {
            try {
                const jobsQuery = query(
                    collectionGroup(db, 'jobs'), 
                    where('status', '==', 'active'),
                    orderBy('createdAt', 'desc')
                );

                const jobsSnapshot = await getDocs(jobsQuery);
                const jobsData = [];

                for (const jobDoc of jobsSnapshot.docs) {
                    const jobData = jobDoc.data();
                    const businessRef = jobDoc.ref.parent.parent;

                    if (businessRef) {
                        const businessSnap = await getDoc(businessRef);
                        if (businessSnap.exists()) {
                            const businessData = businessSnap.data();
                            jobsData.push({
                                id: jobDoc.id,
                                ...jobData,
                                businessName: businessData.name || 'Nombre no disponible',
                                businessLogo: businessData.images?.logoUrl || null,
                                businessId: businessRef.id,
                                createdAt: jobData.createdAt ? convertTimestamp(jobData.createdAt) : new Date(),
                            });
                        }
                    }
                }
                setJobs(jobsData);
            } catch (error) {
                console.error("Error fetching jobs:", error);
            } finally {
                setLoading(false);
            }
        }
        getAllJobs();
    }, []);
    
    return { jobs, loading };
}


export default function JobsPage() {
    const { jobs, loading } = useJobs();
    const [selectedJob, setSelectedJob] = useState<any | null>(null);

    const getBenefitLabel = (benefitId: string) => {
        return jobBenefitsOptions.find(opt => opt.id === benefitId)?.label || benefitId;
    }

    if (loading) {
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
                    {Array.from({length: 3}).map((_, i) => (
                        <Card key={i}><CardContent className="p-6"><Skeleton className="h-24" /></CardContent></Card>
                    ))}
                </div>
            </div>
        )
    }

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
                                        <button onClick={() => setSelectedJob(job)} className="text-left hover:underline">{job.title || 'Puesto no especificado'}</button>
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
                             <Button onClick={() => setSelectedJob(job)}>Ver Más</Button>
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

             <Sheet open={!!selectedJob} onOpenChange={(isOpen) => !isOpen && setSelectedJob(null)}>
                <SheetContent className="w-full max-w-lg overflow-y-auto">
                    {selectedJob && (
                        <>
                            <SheetHeader className="mb-6">
                                <SheetTitle className="text-2xl font-headline">{selectedJob.title}</SheetTitle>
                                <SheetDescription className="space-y-1">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Building size={14} />
                                        <span>{selectedJob.businessName}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <MapPin size={14} />
                                        <span>{selectedJob.location}</span>
                                    </div>
                                </SheetDescription>
                            </SheetHeader>

                            <div className="space-y-6">
                                <div>
                                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Info size={18}/> Salario y Jornada</h4>
                                    <div className="flex flex-wrap gap-2">
                                         {selectedJob.jobType && <Badge variant="secondary" className="capitalize text-base py-1">{selectedJob.jobType.replace('-', ' ')}</Badge>}
                                        {selectedJob.salary && <Badge variant="outline" className="text-base py-1">{selectedJob.salary}</Badge>}
                                    </div>
                                </div>
                                <Separator/>
                                <div>
                                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><AlignLeft size={18}/> Descripción del Puesto</h4>
                                    <p className="text-muted-foreground whitespace-pre-wrap">{selectedJob.description}</p>
                                </div>
                                 <Separator/>
                                <div>
                                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><CheckSquare size={18}/> Requisitos</h4>
                                    <p className="text-muted-foreground whitespace-pre-wrap">{selectedJob.requirements}</p>
                                </div>
                                {selectedJob.benefits && selectedJob.benefits.length > 0 && (
                                    <>
                                     <Separator/>
                                     <div>
                                        <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Handshake size={18}/> Beneficios</h4>
                                        <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                           {selectedJob.benefits.map((benefit: string) => (
                                               <li key={benefit}>{getBenefitLabel(benefit)}</li>
                                           ))}
                                        </ul>
                                     </div>
                                    </>
                                )}
                                 <Separator/>
                                <div>
                                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-2"><Briefcase size={18}/> Cómo aplicar</h4>
                                    <p className="text-muted-foreground whitespace-pre-wrap">{selectedJob.contactInfo}</p>
                                </div>
                            </div>

                            <SheetFooter className="mt-8">
                                <Button asChild>
                                    <Link href={`/directorio/${selectedJob.businessId}`}>Ver Perfil del Negocio <ExternalLink className="ml-2 h-4 w-4"/></Link>
                                </Button>
                            </SheetFooter>
                        </>
                    )}
                </SheetContent>
            </Sheet>

        </div>
    );
}
