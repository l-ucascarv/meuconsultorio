import React from 'react';
import { CalendarDays, FileText, Users, Wallet } from 'lucide-react';

const showcases = [
  {
    title: 'Documentos psicológicos',
    description: 'Prepare relatórios, laudos, pareceres, atestados e declarações em um fluxo organizado, com espaço para revisar cada informação.',
    image: '/images/screenshot-document.png',
    alt: 'Tela de elaboração de documentos psicológicos no Meu Consultório',
    icon: FileText,
  },
  {
    title: 'Gestão de pacientes',
    description: 'Consulte cadastros, histórico de atendimentos e arquivos de cada paciente sem perder o contexto do acompanhamento.',
    image: '/images/screenshot-patients.png',
    alt: 'Tela de gestão de pacientes no Meu Consultório',
    icon: Users,
  },
  {
    title: 'Controle financeiro',
    description: 'Acompanhe receitas, despesas e resultados do consultório em uma área dedicada à gestão financeira.',
    image: '/images/screenshot-financial.png',
    alt: 'Tela do controle financeiro do Meu Consultório',
    icon: Wallet,
  },
];

const ShowcaseSection: React.FC = () => (
  <section className="bg-slate-50 py-16 md:py-20">
    <div className="mx-auto max-w-7xl px-5 lg:px-8">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-sm font-semibold text-indigo-700">Conheça a plataforma</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">Uma rotina mais simples, tela por tela</h2>
        <p className="mt-4 leading-relaxed text-slate-600">Veja as principais áreas para organizar o trabalho do consultório.</p>
      </div>

      <div className="space-y-12 md:space-y-16">
        {showcases.map((item, index) => (
          <article key={item.title} className="grid items-center gap-7 md:grid-cols-2 md:gap-12">
            <div className={index % 2 === 0 ? 'order-2 md:order-1' : 'order-2'}>
              <div className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700">
                <item.icon className="h-4 w-4" /> {item.title}
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-slate-900">{item.title}</h3>
              <p className="mt-3 max-w-lg leading-relaxed text-slate-600">{item.description}</p>
            </div>
            <div className={index % 2 === 0 ? 'order-1 md:order-2' : 'order-1'}>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <img src={item.image} alt={item.alt} className="block h-auto w-full" loading="lazy" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default ShowcaseSection;
