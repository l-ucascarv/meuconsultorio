import React, { useState } from 'react';
import { AppView, PrimaryColor } from '../../types/psicodoc';
import { COLOR_PALETTES } from '../../constants/psicodoc';
import { Icons } from './Icons';

interface BottomNavProps {
  view: AppView;
  setView: (view: AppView) => void;
  primaryColor: PrimaryColor;
}

const moreItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
  { id: 'create', label: 'Novo documento', icon: <Icons.FileText /> },
  { id: 'history', label: 'Histórico', icon: <Icons.History /> },
  { id: 'anamnesis', label: 'Anamnese', icon: <Icons.ClipboardList /> },
  { id: 'availability', label: 'Agendamento online', icon: <Icons.Share /> },
  { id: 'financial', label: 'Financeiro', icon: <Icons.Wallet /> },
  { id: 'profile', label: 'Meu perfil', icon: <Icons.User /> },
];

export const BottomNav: React.FC<BottomNavProps> = ({ view, setView, primaryColor }) => {
  const palette = COLOR_PALETTES[primaryColor];
  const [showMore, setShowMore] = useState(false);

  const mainItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Início', icon: <Icons.Home /> },
    { id: 'agenda', label: 'Agenda', icon: <Icons.Calendar /> },
    { id: 'patients', label: 'Pacientes', icon: <Icons.Users /> },
  ];

  const isMoreActive = moreItems.some(item => item.id === view);

  return (
    <>
      {showMore && (
        <div
          className="fixed inset-0 z-[60] bg-black/20"
          onClick={() => setShowMore(false)}
          onKeyDown={event => {
            if (event.key === 'Escape') setShowMore(false);
          }}
        >
          <div className="absolute inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] mx-auto max-w-lg">
            <div
              className="rounded-2xl border border-border bg-card p-2 shadow-xl animate-slide-up"
              onClick={event => event.stopPropagation()}
            >
              <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mais opções</p>
              {moreItems.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setView(item.id); setShowMore(false); }}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-muted"
                  style={view === item.id ? { background: `${palette.hex}14`, color: palette.hex } : undefined}
                >
                  <span className="flex h-5 w-5 items-center justify-center">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Navegação principal"
        className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 px-3 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <div className="mx-auto flex h-16 max-w-lg items-stretch justify-around">
          {mainItems.map(item => {
            const active = view === item.id || (item.id === 'patients' && view === 'patient_folder');
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => { setView(item.id); setShowMore(false); }}
                className={`bottom-nav-item min-w-0 flex-1 gap-1 rounded-lg px-2 py-2 ${active ? 'bottom-nav-item-active' : 'bottom-nav-item-inactive'}`}
                style={active ? { color: palette.hex } : undefined}
              >
                {item.icon}
                <span className="text-[11px] font-semibold">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            aria-expanded={showMore}
            aria-label={showMore ? 'Fechar mais opções' : 'Abrir mais opções'}
            onClick={() => setShowMore(value => !value)}
            className={`bottom-nav-item min-w-0 flex-1 gap-1 rounded-lg px-2 py-2 ${isMoreActive || showMore ? 'bottom-nav-item-active' : 'bottom-nav-item-inactive'}`}
            style={isMoreActive || showMore ? { color: palette.hex } : undefined}
          >
            <Icons.MoreHorizontal />
            <span className="text-[11px] font-semibold">Mais</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default BottomNav;
