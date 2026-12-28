import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface AppDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

/** Diálogo compartilhado: foco, Escape e retorno de foco ficam com o Radix. */
export const AppDialog: React.FC<AppDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent
      className={cn(
        'top-auto bottom-0 left-0 w-full max-w-none translate-x-0 translate-y-0 rounded-t-3xl border-border bg-card p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-elevation-lg md:bottom-auto md:left-[50%] md:top-[50%] md:max-w-lg md:translate-x-[-50%] md:translate-y-[-50%] md:rounded-3xl md:p-6',
        className,
      )}
    >
      <DialogHeader className="text-left">
        <DialogTitle>{title}</DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
      </DialogHeader>
      {children}
    </DialogContent>
  </Dialog>
);

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  confirmLabel = 'Excluir',
  cancelLabel = 'Cancelar',
}) => (
  <AppDialog open={open} onOpenChange={onOpenChange} title={title} description={description} className="md:max-w-sm">
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      <button type="button" onClick={() => onOpenChange(false)} className="btn-secondary flex-1">
        {cancelLabel}
      </button>
      <button
        type="button"
        onClick={() => {
          onConfirm();
          onOpenChange(false);
        }}
        className="btn-primary flex-1 bg-destructive text-destructive-foreground shadow-none hover:bg-destructive/90"
      >
        {confirmLabel}
      </button>
    </div>
  </AppDialog>
);
