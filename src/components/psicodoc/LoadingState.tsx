import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export const LoadingState: React.FC<{ label?: string; className?: string }> = ({
  label = 'Carregando...',
  className,
}) => (
  <div role="status" aria-live="polite" className={cn('flex items-center justify-center gap-3 text-sm text-muted-foreground', className)}>
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/25 border-t-primary" aria-hidden="true" />
    <span>{label}</span>
  </div>
);

export const PageSkeleton: React.FC = () => (
  <div className="mx-auto w-full max-w-4xl space-y-6 py-4" aria-label="Carregando conteúdo" role="status">
    <Skeleton className="h-28 w-full rounded-3xl" />
    <div className="space-y-3">
      <Skeleton className="h-5 w-40" />
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-32 rounded-2xl" />)}
      </div>
    </div>
    <Skeleton className="h-24 w-full rounded-2xl" />
    <span className="sr-only">Carregando seus dados...</span>
  </div>
);
