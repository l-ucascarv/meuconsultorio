import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, FileText, ShieldCheck, Sparkles, Users } from 'lucide-react';

const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  return (
    <section className="relative isolate overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_20%,rgba(99,102,241,0.32),transparent_42%),radial-gradient(ellipse_at_90%_80%,rgba(20,184,166,0.16),transparent_38%)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 md:py-28 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-4 py-2 text-xs font-bold tracking-wide text-indigo-100"><ShieldCheck className="h-4 w-4" /> TECNOLOGIA PARA A ROTINA DO PSICÓLOGO</div>
          <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Sua clínica organizada. <span className="text-indigo-300">Sua atenção no que importa.</span></h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-slate-300">Documentos psicológicos com apoio de IA, prontuários, agenda e gestão financeira em uma plataforma simples e integrada.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => navigate('/auth')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-7 py-4 font-bold text-white shadow-xl shadow-indigo-950/40 transition hover:-translate-y-0.5 hover:bg-indigo-400">Começar meu teste gratuito <ArrowRight className="h-4 w-4" /></button>
            <button onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} className="rounded-xl border border-white/20 px-7 py-4 font-bold text-white transition hover:bg-white/10">Conhecer os planos</button>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300"><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Teste gratuito de 7 dias</span><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Acesso online</span><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Gestão integrada</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-6 rounded-[2rem] bg-indigo-500/20 blur-3xl" />
          <div className="relative rounded-[1.7rem] border border-white/15 bg-white p-3 shadow-2xl shadow-black/40 sm:p-5">
            <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-4"><div><p className="text-xs font-semibold text-slate-400">PAINEL DE CONTROLE</p><p className="mt-1 text-lg font-extrabold text-slate-900">Visão geral</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Tudo em ordem</span></div>
            <div className="grid grid-cols-3 gap-2 py-4 sm:gap-3">{[{label:'Pacientes',value:'128',icon:Users},{label:'Agenda',value:'08',icon:CalendarDays},{label:'Documentos',value:'34',icon:FileText}].map((item)=> <div key={item.label} className="rounded-xl bg-slate-50 p-3 sm:p-4"><item.icon className="h-4 w-4 text-indigo-600" /><p className="mt-3 text-xl font-black text-slate-900 sm:text-2xl">{item.value}</p><p className="mt-1 text-[10px] font-semibold text-slate-500 sm:text-xs">{item.label}</p></div>)}</div>
            <div className="rounded-xl border border-slate-100 p-4"><div className="flex items-center justify-between"><p className="text-sm font-bold text-slate-800">Atividade recente</p><Sparkles className="h-4 w-4 text-indigo-500" /></div><div className="mt-4 space-y-4">{[{title:'Relatório psicológico',sub:'Documento preparado com IA',time:'Agora'},{title:'Consulta agendada',sub:'Paciente • Hoje, 14:30',time:'Hoje'},{title:'Prontuário atualizado',sub:'Registro salvo com segurança',time:'Ontem'}].map((item)=> <div key={item.title} className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50"><Check className="h-4 w-4 text-indigo-600" /></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-800 sm:text-sm">{item.title}</p><p className="truncate text-[10px] text-slate-500 sm:text-xs">{item.sub}</p></div><span className="text-[10px] text-slate-400">{item.time}</span></div>)}</div></div>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-800"><ShieldCheck className="h-4 w-4" /> Ferramentas pensadas para a prática clínica</div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default HeroSection;
