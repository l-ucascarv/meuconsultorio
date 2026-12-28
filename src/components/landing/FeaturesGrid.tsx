import React from 'react';
import { CalendarDays, FileText, Users, Wallet } from 'lucide-react';

const features = [
  {
    icon: Users,
    title: 'Gestão de pacientes',
    description: 'Cadastros, prontuários e histórico organizados para facilitar o acompanhamento clínico.',
  },
  {
    icon: FileText,
    title: 'Documentos psicológicos',
    description: 'Fluxo de elaboração de relatórios, laudos, pareceres, atestados e declarações.',
  },
  {
    icon: CalendarDays,
    title: 'Agenda e agendamento',
    description: 'Organize horários e disponibilize agendamento online para seus pacientes.',
  },
  {
    icon: Wallet,
    title: 'Financeiro',
    description: 'Registre receitas e despesas e acompanhe os resultados do consultório.',
  },
];

const FeaturesGrid: React.FC = () => (
  <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 md:py-20">
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <h2 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">O essencial para administrar seu consultório</h2>
      <p className="mt-4 leading-relaxed text-slate-600">As principais ferramentas reunidas em uma plataforma simples de usar.</p>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {features.map(feature => (
        <article key={feature.title} className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
            <feature.icon className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
        </article>
      ))}
    </div>
  </section>
);

export default FeaturesGrid;
