
'use client';

// Este es un componente wrapper para cargar la página de edición de forma segura.
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import JobFormPageContent from '@/app/dashboard/mis-negocios/[id]/empleos/crear/page';

function EditJobPage() {
    const searchParams = useSearchParams();
    const jobId = searchParams.get('jobId');

    // Reutilizamos el componente de creación, pasándole el jobId para que actúe en modo edición.
    return <JobFormPageContent jobId={jobId} />;
}

export default function EditJobPageWrapper() {
    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Cargando editor...</p>
            </div>
        }>
            <EditJobPage />
        </Suspense>
    );
}
