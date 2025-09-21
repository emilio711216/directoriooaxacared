
'use client';

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface StepperProps {
  steps: { id: string; name: string }[];
  currentStep: number;
  goToStep: (step: number) => void;
}

export default function Stepper({ steps, currentStep, goToStep }: StepperProps) {
  return (
    <nav aria-label="Progreso del formulario">
      <ol className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {steps.slice(0, -1).map((step, index) => { // Omitir el paso de confirmación
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          
          return (
            <li key={step.id} className="flex-shrink-0">
              <button
                onClick={() => isCompleted && goToStep(index)}
                disabled={!isCompleted && !isCurrent}
                className={cn(
                  'flex items-center gap-2 rounded-full px-3 py-1 text-sm transition-colors',
                  isCurrent
                    ? 'bg-primary text-primary-foreground'
                    : isCompleted
                    ? 'bg-secondary text-secondary-foreground hover:bg-muted'
                    : 'bg-muted text-muted-foreground',
                  !isCompleted && !isCurrent && 'cursor-not-allowed'
                )}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full text-xs',
                    isCurrent ? 'bg-primary-foreground text-primary' : 'bg-background text-foreground'
                  )}>
                    {index + 1}
                  </span>
                )}
                <span className="hidden sm:inline">{step.name}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
