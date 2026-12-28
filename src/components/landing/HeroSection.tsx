import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';

const HeroSection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="bg-slate-950 text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-indigo-200">
            <ShieldCheck className="h-4 w-4" /> Gestão clínica para psicólogos
          </div>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Mais organização para sua rotina clínica.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
            Organize pacientes, agenda, documentos e financeiro em um só lugar, com ferramentas feitas para acompanhar o dia a dia do consultório.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => navigate('/auth')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-indigo-400">
              Começar gratuitamente <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={() => document.getElementById('recursos')?.scrollIntoView({ behavior: 'smooth' })} className="min-h-12 rounded-xl border border-white/20 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10">
              Conhecer recursos
            </button>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-300">
            <li className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Teste gratuito de 7 dias</li>
            <li className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Acesso online</li>
            <li className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Dados protegidos</li>
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-2xl">
          <div className="overflow-hidden rounded-2xl border border-white/15 bg-white p-2 shadow-2xl sm:p-3">
            <img
              src="/images/screenshot-patients.png"
              alt="Tela de gestão de pacientes do Meu Consultório"
              className="block h-auto w-full rounded-lg"
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <p className="mt-3 text-center text-xs text-slate-400">Uma visão do ambiente de trabalho do Meu Consultório</p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
