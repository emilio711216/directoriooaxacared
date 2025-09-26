
'use client';

import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import JobForm from '@/app/dashboard/mis-negocios/[id]/empleos/job-form';

function CreateJobPage() {
    return <JobForm />;
}

export default function CreateJobPageWrapper() {
    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Cargando...</p>
            </div>
        }>
            <CreateJobPage />
        </Suspense>
    )
}
