import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { FileText, ShieldCheck } from 'lucide-react';
import HeroSection from '@/components/landing/HeroSection';
import FeaturesGrid from '@/components/landing/FeaturesGrid';
import ShowcaseSection from '@/components/landing/ShowcaseSection';
import DocumentTypesSection from '@/components/landing/DocumentTypesSection';
import PricingSection from '@/components/landing/PricingSection';
import CTASection from '@/components/landing/CTASection';
import FooterSection from '@/components/landing/FooterSection';

const Index: React.FC = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  React.useEffect(() => { if (!loading && user) navigate('/app', { replace: true }); }, [user, loading, navigate]);
  if (loading) return <div className="min-h-screen grid place-items-center bg-background"><div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" /></div>;
  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"><FileText className="h-5 w-5" /></span>
            <span><span className="block text-base font-extrabold tracking-tight">Meu Consultório</span><span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Gestão para sua clínica</span></span>
          </button>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#recursos" className="transition hover:text-indigo-600">Recursos</a><a href="#documentos" className="transition hover:text-indigo-600">Documentos</a><a href="#pricing" className="transition hover:text-indigo-600">Planos</a>
          </nav>
          <div className="flex items-center gap-3"><button onClick={() => navigate('/auth')} className="hidden rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 sm:inline-flex">Entrar</button><button onClick={() => navigate('/auth')} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700">Começar grátis</button></div>
        </div>
      </header>
      <HeroSection />
      <div id="recursos"><FeaturesGrid /></div><ShowcaseSection /><div id="documentos"><DocumentTypesSection /></div><PricingSection /><CTASection /><FooterSection />
      <div className="fixed bottom-5 left-5 z-30 hidden items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-600 shadow-lg backdrop-blur md:flex"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Foco em privacidade e segurança</div>
    </div>
  );
};
export default Index;
