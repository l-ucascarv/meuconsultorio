import React from 'react';
import { FileText, DollarSign, Users, CalendarDays, TrendingUp, Search, Plus, CheckCircle2, Clock3 } from 'lucide-react';

const ShowcaseSection: React.FC = () => {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
      <div className="mb-10 text-center">
        <h2 className="mb-3 text-3xl font-black text-foreground md:text-4xl">Conheça o Sistema</h2>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          Veja como o nosso sistema simplifica sua rotina com ferramentas intuitivas e poderosas
        </p>
      </div>

      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        {/* Documentos */}
        <article className="overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><FileText className="h-4 w-4" /></span>
            <span className="text-sm font-bold text-primary">Criação de Documentos</span>
          </div>
          <h3 className="mb-2 text-xl font-black text-foreground">Gere relatórios com IA em segundos</h3>
          <p className="mb-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Preencha os dados do paciente e a demanda, e nossa IA gera documentos completos em conformidade com a Resolução CFP 06/2019. Relatórios, laudos, pareceres, atestados e declarações — tudo pronto para uso.
          </p>
          <div className="mx-auto max-w-md rounded-xl border border-border bg-background p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">Novo documento</span>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">Assistente IA</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-border px-3 py-2">
                <p className="mb-1 text-[10px] text-muted-foreground">Paciente</p>
                <p className="text-xs font-medium text-foreground">Selecionar paciente</p>
              </div>
              <div className="rounded-lg border border-border px-3 py-2">
                <p className="mb-1 text-[10px] text-muted-foreground">Tipo de documento</p>
                <p className="text-xs font-medium text-foreground">Relatório psicológico</p>
              </div>
            </div>
            <div className="mt-2 rounded-lg border border-border px-3 py-3">
              <p className="mb-2 text-[10px] text-muted-foreground">Informações para elaboração</p>
              <div className="space-y-2"><div className="h-1.5 w-full rounded bg-muted" /><div className="h-1.5 w-4/5 rounded bg-muted" /><div className="h-1.5 w-2/3 rounded bg-muted" /></div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground"><span>Gerar documento com IA</span></div>
          </div>
        </article>

        {/* Pacientes */}
        <article className="overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><Users className="h-4 w-4" /></span>
            <span className="text-sm font-bold text-primary">Gestão de Pacientes</span>
          </div>
          <h3 className="mb-2 text-xl font-black text-foreground">Organize seus pacientes</h3>
          <p className="mb-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Cadastre pacientes, armazene prontuários, acompanhe históricos de atendimento e tenha tudo organizado em um só lugar. Busca rápida e filtros inteligentes para encontrar qualquer informação.
          </p>
          <div className="mx-auto max-w-md rounded-xl border border-border bg-background p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground"><Search className="h-3.5 w-3.5" /> Buscar paciente</div>
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Plus className="h-4 w-4" /></span>
            </div>
            <div className="mb-3 flex gap-2 text-[10px] font-medium">
              <span className="rounded-full bg-primary/10 px-3 py-1.5 text-primary">Todos</span>
              <span className="rounded-full bg-muted px-3 py-1.5 text-muted-foreground">Ativos</span>
              <span className="rounded-full bg-muted px-3 py-1.5 text-muted-foreground">Arquivados</span>
            </div>
            <div className="divide-y divide-border rounded-lg border border-border">
              {['Prontuário e histórico','Dados cadastrais','Documentos anexados'].map((label) => (
                <div key={label} className="flex items-center gap-3 px-3 py-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary"><FileText className="h-3.5 w-3.5" /></span>
                  <span className="flex-1 text-xs font-medium text-foreground">{label}</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Agenda e financeiro em blocos compactos */}
        <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><CalendarDays className="h-4 w-4" /></span>
            <span className="text-sm font-bold text-primary">Agenda Inteligente</span>
          </div>
          <h3 className="mb-3 text-lg font-black text-foreground">Sua rotina em ordem</h3>
          <div className="rounded-xl border border-border bg-background p-3">
            <div className="mb-3 flex items-center justify-between"><span className="text-xs font-semibold text-foreground">Agenda de atendimentos</span><span className="text-[10px] text-muted-foreground">Visualização semanal</span></div>
            <div className="grid grid-cols-5 gap-2">
              {['SEG','TER','QUA','QUI','SEX'].map((day) => <div key={day} className="rounded-lg bg-muted/70 p-2 text-center"><p className="mb-2 text-[9px] font-bold text-muted-foreground">{day}</p><div className="mx-auto h-7 w-full rounded-md bg-primary/15" /><div className="mx-auto mt-2 h-5 w-3/4 rounded-md bg-primary/10" /></div>)}
            </div>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground"><Clock3 className="h-3.5 w-3.5" /> Horários e compromissos em um só lugar</div>
          </div>
        </article>

        <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><TrendingUp className="h-4 w-4" /></span>
            <span className="text-sm font-bold text-primary">Gestão Financeira</span>
          </div>
          <h3 className="mb-3 text-lg font-black text-foreground">Acompanhe suas finanças</h3>
          <div className="rounded-xl border border-border bg-background p-3">
            <div className="mb-3 flex items-center justify-between"><span className="text-xs font-semibold text-foreground">Resumo financeiro</span><DollarSign className="h-4 w-4 text-primary" /></div>
            <div className="grid grid-cols-3 gap-2">
              {[{label:'Receitas',tone:'bg-emerald-500/10'},{label:'Despesas',tone:'bg-rose-500/10'},{label:'Saldo',tone:'bg-primary/10'}].map((item) => <div key={item.label} className={`rounded-lg ${item.tone} p-3`}><p className="text-[10px] text-muted-foreground">{item.label}</p><p className="mt-1 text-base font-bold text-foreground">—</p></div>)}
            </div>
            <p className="mt-3 text-[10px] text-muted-foreground">Indicadores organizados a partir dos seus próprios lançamentos.</p>
          </div>
        </article>
      </div>
    </section>
  );
};

export default ShowcaseSection;
