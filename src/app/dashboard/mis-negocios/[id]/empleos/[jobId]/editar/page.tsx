
'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import JobForm from '@/app/dashboard/mis-negocios/[id]/empleos/job-form';

function EditJobPage() {
    const params = useParams();
    const jobId = params.jobId as string;

    return <JobForm jobId={jobId} />;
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
