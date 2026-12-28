import React from 'react';
import { PrimaryColor, PsychologistInfo } from '../../types/psicodoc';
import { COLOR_PALETTES } from '../../constants/psicodoc';
import { Icons } from './Icons';

interface HomeViewProps {
  psychoInfo: PsychologistInfo;
  setView: (view: 'create' | 'patients' | 'agenda' | 'history' | 'financial') => void;
  reportsCount: number;
  patientsCount: number;
  appointmentsToday: number;
}

export const HomeView: React.FC<HomeViewProps> = ({
  psychoInfo,
  setView,
  reportsCount,
  patientsCount,
  appointmentsToday,
}) => {
  const palette = COLOR_PALETTES[psychoInfo.primaryColor];

  return (
    <div className="mx-auto max-w-4xl space-y-6 py-5 page-enter md:space-y-8 md:py-8">
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground">Bem-vindo(a),</p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          {psychoInfo.name || 'Seu consultório'}
        </h1>
        {psychoInfo.crp && <p className="text-sm text-muted-foreground">CRP: {psychoInfo.crp}</p>}
      </header>

      <section aria-labelledby="home-primary-action" className="rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: `${palette.hex}14`, color: palette.hex }}>
            <Icons.FileText />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="home-primary-action" className="font-semibold text-foreground">Precisa preparar um documento?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Comece por aqui e encontre seus pacientes durante o preenchimento.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setView('create')}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
          style={{ backgroundColor: palette.hex }}
        >
          <Icons.PlusCircle />
          Novo documento
        </button>
      </section>

      <section aria-labelledby="home-summary">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="home-summary" className="text-base font-semibold text-foreground">Resumo do consultório</h2>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Pacientes</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-foreground">{patientsCount}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Hoje</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-foreground">{appointmentsToday}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">atendimentos</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Documentos</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-foreground">{reportsCount}</p>
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-muted/50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-muted-foreground"><Icons.ClipboardList /></span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Organização e responsabilidade profissional</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Mantenha registros, documentos e informações clínicas organizados. Revise todo documento antes de utilizá-lo.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeView;
