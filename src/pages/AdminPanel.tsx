import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LayoutDashboard, Users, ShieldCheck, Clock3, CreditCard, RefreshCw, Search, CheckCircle2, AlertTriangle, CalendarDays, ArrowLeft, ExternalLink, Activity, UserPlus } from 'lucide-react';

type AdminTab = 'overview' | 'users' | 'access' | 'trials' | 'billing' | 'plans';
type UserProfile = {
  id: string; user_id: string; email: string; name: string | null; slug: string | null;
  crp: string | null; specialty: string | null; subscription_status: string | null;
  subscription_plan: string | null; created_at: string; consent_accepted?: boolean;
  must_change_password?: boolean | null;
};
type Subscription = {
  id: string; user_id: string; status: string; environment: string; stripe_customer_id: string;
  stripe_subscription_id: string; current_period_start: string | null; current_period_end: string | null;
  cancel_at_period_end: boolean | null; price_id: string | null; product_id: string | null; created_at: string;
};
type Plan = { id: string; name: string; description: string | null; price_monthly: number; price_yearly: number | null; is_active: boolean | null; max_patients: number | null; max_documents_per_month: number | null; features: unknown };

const TRIAL_DAYS = 7;
const dateFmt = (value?: string | null) => value ? new Date(value).toLocaleDateString('pt-BR') : '—';
const money = (value?: number | null) => typeof value === 'number' ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—';
const trialEnd = (createdAt: string) => new Date(new Date(createdAt).getTime() + TRIAL_DAYS * 86400000);
const daysLeft = (createdAt: string) => Math.ceil((trialEnd(createdAt).getTime() - Date.now()) / 86400000);

const statusLabel: Record<string, string> = {
  active: 'Ativo', trial: 'Teste grátis', pending: 'Pendente', inactive: 'Inativo',
  cancelled: 'Cancelado', past_due: 'Pagamento atrasado', unpaid: 'Não pago',
  incomplete: 'Incompleto', incomplete_expired: 'Expirado', paused: 'Pausado',
};
const statusVariant = (status?: string | null): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (status === 'active') return 'default';
  if (status === 'trial') return 'secondary';
  if (['inactive', 'cancelled', 'past_due', 'unpaid', 'incomplete_expired'].includes(status || '')) return 'destructive';
  return 'outline';
};

const AdminPanel: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadData = useCallback(async () => {
    setRefreshing(true);
    const [usersResult, subsResult, plansResult] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('subscriptions').select('*').order('created_at', { ascending: false }),
      supabase.from('subscription_plans').select('*').order('price_monthly', { ascending: true }),
    ]);
    if (usersResult.error) toast({ title: 'Erro ao carregar inscritos', description: usersResult.error.message, variant: 'destructive' });
    else setUsers((usersResult.data || []) as UserProfile[]);
    if (subsResult.error && !/does not exist|schema cache/i.test(subsResult.error.message)) toast({ title: 'Erro ao carregar cobranças', description: subsResult.error.message, variant: 'destructive' });
    else setSubscriptions((subsResult.data || []) as Subscription[]);
    if (plansResult.error) toast({ title: 'Erro ao carregar planos', description: plansResult.error.message, variant: 'destructive' });
    else setPlans((plansResult.data || []) as Plan[]);
    setRefreshing(false);
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    let alive = true;
    const check = async () => {
      if (!user) { navigate('/auth', { replace: true }); return; }
      const { data, error } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
      if (!alive) return;
      if (error || !data) { setAuthorized(false); navigate('/app', { replace: true }); return; }
      setAuthorized(true);
      await loadData();
    };
    void check();
    return () => { alive = false; };
  }, [user, navigate, loadData]);

  const userById = useMemo(() => new Map(users.map(item => [item.user_id, item])), [users]);
  const activeUsers = users.filter(item => item.subscription_status === 'active').length;
  const trialUsers = users.filter(item => item.subscription_status === 'trial').length;
  const pendingUsers = users.filter(item => ['pending', 'inactive'].includes(item.subscription_status || '')).length;
  const expiringTrials = users.filter(item => item.subscription_status === 'trial' && daysLeft(item.created_at) >= 0 && daysLeft(item.created_at) <= 3).sort((a,b) => daysLeft(a.created_at)-daysLeft(b.created_at));
  const expiredTrials = users.filter(item => item.subscription_status === 'trial' && daysLeft(item.created_at) < 0);
  const activeSubscriptions = subscriptions.filter(item => item.status === 'active').length;

  const filteredUsers = users.filter(item => {
    const text = [item.name, item.email, item.slug, item.crp].filter(Boolean).join(' ').toLowerCase();
    return text.includes(query.toLowerCase()) && (statusFilter === 'all' || item.subscription_status === statusFilter);
  });

  const updateStatus = async (item: UserProfile, status: string) => {
    const { error } = await supabase.from('profiles').update({ subscription_status: status as 'active' | 'inactive' | 'pending' | 'cancelled' | 'trial' }).eq('id', item.id);
    if (error) {
      toast({ title: 'Não foi possível atualizar o acesso', description: error.message, variant: 'destructive' });
      return;
    }
    setUsers(prev => prev.map(userItem => userItem.id === item.id ? { ...userItem, subscription_status: status } : userItem));
    toast({ title: status === 'active' ? 'Acesso liberado' : 'Status atualizado', description: `O cadastro de ${item.name || item.email} foi atualizado.` });
  };

  const navItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
    { id: 'users', label: 'Inscritos', icon: Users },
    { id: 'access', label: 'Liberações', icon: ShieldCheck },
    { id: 'trials', label: 'Períodos gratuitos', icon: Clock3 },
    { id: 'billing', label: 'Cobranças', icon: CreditCard },
    { id: 'plans', label: 'Planos', icon: Activity },
  ];

  if (loading || authorized !== true) return <div className="min-h-screen grid place-items-center bg-slate-50"><div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" /></div>;

  const StatCard = ({ title, value, detail, icon: Icon, accent = 'indigo' }: { title: string; value: number | string; detail: string; icon: React.ElementType; accent?: string }) => (
    <Card className="border-slate-200 shadow-sm"><CardContent className="flex items-start justify-between p-5"><div><p className="text-sm font-medium text-slate-500">{title}</p><p className="mt-2 text-3xl font-black tracking-tight text-slate-900">{value}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></div><span className={`rounded-xl p-3 ${accent === 'emerald' ? 'bg-emerald-50 text-emerald-700' : accent === 'amber' ? 'bg-amber-50 text-amber-700' : accent === 'rose' ? 'bg-rose-50 text-rose-700' : 'bg-indigo-50 text-indigo-700'}`}><Icon className="h-5 w-5" /></span></CardContent></Card>
  );

  const UserTable = ({ rows }: { rows: UserProfile[] }) => (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <Table><TableHeader><TableRow className="bg-slate-50 hover:bg-slate-50"><TableHead>Profissional</TableHead><TableHead>Cadastro</TableHead><TableHead>Plano</TableHead><TableHead>Acesso</TableHead><TableHead className="text-right">Ação rápida</TableHead></TableRow></TableHeader>
        <TableBody>{rows.map(item => <TableRow key={item.id}>
          <TableCell><div className="font-semibold text-slate-900">{item.name || 'Nome não informado'}</div><div className="text-xs text-slate-500">{item.email}</div>{item.crp && <div className="mt-1 text-xs text-slate-400">CRP {item.crp}</div>}</TableCell>
          <TableCell className="text-sm text-slate-600">{dateFmt(item.created_at)}</TableCell>
          <TableCell className="text-sm text-slate-600">{item.subscription_plan || 'Sem plano'}</TableCell>
          <TableCell><Badge variant={statusVariant(item.subscription_status)}>{statusLabel[item.subscription_status || ''] || item.subscription_status || 'Sem status'}</Badge></TableCell>
          <TableCell className="text-right"><div className="flex justify-end gap-2"><Select value={item.subscription_status || 'inactive'} onValueChange={value => void updateStatus(item, value)}><SelectTrigger className="h-9 w-[145px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Liberar acesso</SelectItem><SelectItem value="trial">Teste grátis</SelectItem><SelectItem value="pending">Pendente</SelectItem><SelectItem value="inactive">Bloquear acesso</SelectItem><SelectItem value="cancelled">Cancelado</SelectItem></SelectContent></Select></div></TableCell>
        </TableRow>)}
        {rows.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-slate-500">Nenhum cadastro encontrado.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3"><Button variant="ghost" size="icon" onClick={() => navigate('/app')}><ArrowLeft className="h-5 w-5" /></Button><span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 text-white"><ShieldCheck className="h-5 w-5" /></span><div><h1 className="font-bold leading-tight">Administração</h1><p className="text-xs text-slate-500">Meu Consultório • Central de gestão</p></div></div>
          <div className="flex items-center gap-3"><span className="hidden text-sm text-slate-500 sm:block">{profile?.email || user?.email}</span><Button variant="outline" size="sm" onClick={() => void loadData()} disabled={refreshing}><RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />Atualizar</Button></div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:px-8">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Menu administrativo</p>
          <nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">{navItems.map(item => <button key={item.id} onClick={() => setTab(item.id)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${tab === item.id ? 'bg-slate-950 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}><item.icon className="h-4 w-4" />{item.label}{item.id === 'trials' && expiringTrials.length > 0 && <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">{expiringTrials.length}</span>}</button>)}</nav>
          <div className="mt-4 rounded-xl bg-indigo-50 p-3"><p className="text-xs font-bold text-indigo-900">Resumo da operação</p><p className="mt-1 text-xs leading-relaxed text-indigo-700">Acompanhe cadastros, acessos, testes gratuitos e assinaturas em um único lugar.</p></div>
        </aside>

        <main className="min-w-0 space-y-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Painel de controle</p><h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{navItems.find(item => item.id === tab)?.label}</h2><p className="mt-1 text-sm text-slate-500">Dados atualizados diretamente do cadastro e do módulo de assinaturas.</p></div><p className="text-xs text-slate-400">Atualizado em {new Date().toLocaleString('pt-BR')}</p></div>

          {tab === 'overview' && <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard title="Total de inscritos" value={users.length} detail="Cadastros na plataforma" icon={Users} />
              <StatCard title="Acessos ativos" value={activeUsers} detail="Usuários liberados" icon={CheckCircle2} accent="emerald" />
              <StatCard title="Em teste gratuito" value={trialUsers} detail="Período de avaliação" icon={Clock3} accent="amber" />
              <StatCard title="Aguardando liberação" value={pendingUsers} detail="Pendentes ou inativos" icon={ShieldCheck} accent="rose" />
            </div>
            <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
              <Card className="border-slate-200 shadow-sm"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">Atenção necessária</CardTitle><AlertTriangle className="h-5 w-5 text-amber-500" /></CardHeader><CardContent className="space-y-3">
                <button onClick={() => setTab('trials')} className="flex w-full items-center justify-between rounded-xl border border-amber-100 bg-amber-50 p-4 text-left transition hover:bg-amber-100"><span><span className="block text-sm font-bold text-amber-950">Testes encerrando em até 3 dias</span><span className="mt-1 block text-xs text-amber-800">Acompanhe e entre em contato antes do fim do período.</span></span><strong className="text-2xl text-amber-900">{expiringTrials.length}</strong></button>
                <button onClick={() => setTab('access')} className="flex w-full items-center justify-between rounded-xl border border-rose-100 bg-rose-50 p-4 text-left transition hover:bg-rose-100"><span><span className="block text-sm font-bold text-rose-950">Cadastros sem acesso ativo</span><span className="mt-1 block text-xs text-rose-800">Revise solicitações e libere quando apropriado.</span></span><strong className="text-2xl text-rose-900">{pendingUsers}</strong></button>
                <button onClick={() => setTab('billing')} className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:bg-slate-100"><span><span className="block text-sm font-bold text-slate-900">Assinaturas registradas</span><span className="mt-1 block text-xs text-slate-600">Confira status e período atual no Stripe.</span></span><strong className="text-2xl text-slate-900">{subscriptions.length}</strong></button>
              </CardContent></Card>
              <Card className="border-slate-200 shadow-sm"><CardHeader><CardTitle className="text-base">Visão das assinaturas</CardTitle></CardHeader><CardContent className="space-y-4"><div className="flex items-center justify-between"><span className="text-sm text-slate-600">Assinaturas ativas</span><strong className="text-xl">{activeSubscriptions}</strong></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: subscriptions.length ? `${Math.min(100, activeSubscriptions / subscriptions.length * 100)}%` : '0%' }} /></div><div className="flex items-center justify-between text-xs text-slate-500"><span>{subscriptions.length} registros</span><span>{subscriptions.length ? Math.round(activeSubscriptions / subscriptions.length * 100) : 0}% ativos</span></div><div className="border-t border-slate-100 pt-4"><div className="flex items-center justify-between"><span className="text-sm text-slate-600">Testes expirados</span><strong>{expiredTrials.length}</strong></div><div className="mt-3 flex items-center justify-between"><span className="text-sm text-slate-600">Planos disponíveis</span><strong>{plans.filter(p => p.is_active).length}</strong></div></div><Button className="w-full" variant="outline" onClick={() => setTab('billing')}>Ver cobranças e assinaturas <ExternalLink className="ml-2 h-4 w-4" /></Button></CardContent></Card>
            </div>
            <Card className="border-slate-200 shadow-sm"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">Inscritos recentes</CardTitle><Button variant="ghost" size="sm" onClick={() => setTab('users')}>Ver todos</Button></CardHeader><CardContent><UserTable rows={users.slice(0, 6)} /></CardContent></Card>
          </>}

          {tab === 'users' && <Card className="border-slate-200 shadow-sm"><CardHeader><CardTitle className="text-base">Todos os inscritos</CardTitle><p className="text-sm text-slate-500">Pesquise por nome, e-mail, slug ou CRP e filtre pelo status da conta.</p></CardHeader><CardContent className="space-y-4"><div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar profissional..." className="pl-9" /></div><Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Filtrar status" /></SelectTrigger><SelectContent><SelectItem value="all">Todos os status</SelectItem><SelectItem value="active">Ativos</SelectItem><SelectItem value="trial">Teste grátis</SelectItem><SelectItem value="pending">Pendentes</SelectItem><SelectItem value="inactive">Inativos</SelectItem><SelectItem value="cancelled">Cancelados</SelectItem></SelectContent></Select></div><UserTable rows={filteredUsers} /><p className="text-xs text-slate-500">Exibindo {filteredUsers.length} de {users.length} inscritos.</p></CardContent></Card>}

          {tab === 'access' && <Card className="border-slate-200 shadow-sm"><CardHeader><CardTitle className="text-base">Central de liberações</CardTitle><p className="text-sm text-slate-500">Libere, suspenda ou altere o acesso de cada profissional. A alteração é aplicada imediatamente no perfil.</p></CardHeader><CardContent className="space-y-4"><div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-emerald-50 p-4"><p className="text-xs font-semibold text-emerald-800">Liberados</p><p className="mt-1 text-2xl font-black text-emerald-950">{activeUsers}</p></div><div className="rounded-xl bg-amber-50 p-4"><p className="text-xs font-semibold text-amber-800">Em análise / pendentes</p><p className="mt-1 text-2xl font-black text-amber-950">{users.filter(u => u.subscription_status === 'pending').length}</p></div><div className="rounded-xl bg-rose-50 p-4"><p className="text-xs font-semibold text-rose-800">Inativos / bloqueados</p><p className="mt-1 text-2xl font-black text-rose-950">{users.filter(u => ['inactive','cancelled'].includes(u.subscription_status || '')).length}</p></div></div><UserTable rows={users.filter(u => u.subscription_status !== 'active')} /></CardContent></Card>}

          {tab === 'trials' && <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-3"><StatCard title="Em avaliação" value={trialUsers} detail={`Prazo padrão: ${TRIAL_DAYS} dias`} icon={Clock3} accent="amber" /><StatCard title="Encerram em até 3 dias" value={expiringTrials.length} detail="Prioridade de contato" icon={CalendarDays} accent="rose" /><StatCard title="Prazo ultrapassado" value={expiredTrials.length} detail="Requer acompanhamento" icon={AlertTriangle} /></div><Card className="border-slate-200 shadow-sm"><CardHeader><CardTitle className="text-base">Acompanhamento dos testes gratuitos</CardTitle><p className="text-sm text-slate-500">O prazo é estimado a partir da data de criação do cadastro (7 dias). Não substitui uma data de trial configurada pelo gateway.</p></CardHeader><CardContent><div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Profissional</TableHead><TableHead>Início</TableHead><TableHead>Previsão de término</TableHead><TableHead>Tempo restante</TableHead><TableHead>Ação</TableHead></TableRow></TableHeader><TableBody>{users.filter(u => u.subscription_status === 'trial').sort((a,b) => trialEnd(a.created_at).getTime()-trialEnd(b.created_at).getTime()).map(item => { const left = daysLeft(item.created_at); return <TableRow key={item.id}><TableCell><p className="font-semibold">{item.name || 'Sem nome'}</p><p className="text-xs text-slate-500">{item.email}</p></TableCell><TableCell>{dateFmt(item.created_at)}</TableCell><TableCell>{trialEnd(item.created_at).toLocaleDateString('pt-BR')}</TableCell><TableCell><Badge variant={left < 0 ? 'destructive' : left <= 3 ? 'secondary' : 'outline'}>{left < 0 ? `Encerrado há ${Math.abs(left)} dia(s)` : left === 0 ? 'Encerra hoje' : `${left} dia(s)`}</Badge></TableCell><TableCell><Button size="sm" onClick={() => void updateStatus(item, 'active')}>Converter em ativo</Button></TableCell></TableRow>})}{trialUsers === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-slate-500">Nenhum usuário em período gratuito.</TableCell></TableRow>}</TableBody></Table></div></CardContent></Card></div>}

          {tab === 'billing' && <Card className="border-slate-200 shadow-sm"><CardHeader><CardTitle className="text-base">Cobranças e assinaturas</CardTitle><p className="text-sm text-slate-500">Acompanhamento dos registros sincronizados com o Stripe, incluindo status, ambiente e período contratado.</p></CardHeader><CardContent><div className="mb-4 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-emerald-50 p-4"><p className="text-xs font-semibold text-emerald-800">Ativas</p><p className="mt-1 text-2xl font-black text-emerald-950">{subscriptions.filter(s => s.status === 'active').length}</p></div><div className="rounded-xl bg-amber-50 p-4"><p className="text-xs font-semibold text-amber-800">Aguardando / incompletas</p><p className="mt-1 text-2xl font-black text-amber-950">{subscriptions.filter(s => ['incomplete','trialing','past_due'].includes(s.status)).length}</p></div><div className="rounded-xl bg-rose-50 p-4"><p className="text-xs font-semibold text-rose-800">Canceladas / não pagas</p><p className="mt-1 text-2xl font-black text-rose-950">{subscriptions.filter(s => ['canceled','unpaid'].includes(s.status)).length}</p></div></div><div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Cliente</TableHead><TableHead>Status Stripe</TableHead><TableHead>Ambiente</TableHead><TableHead>Período atual</TableHead><TableHead>Renovação</TableHead><TableHead>Assinatura</TableHead></TableRow></TableHeader><TableBody>{subscriptions.map(sub => { const linked = userById.get(sub.user_id); return <TableRow key={sub.id}><TableCell><p className="font-semibold">{linked?.name || 'Usuário'}</p><p className="text-xs text-slate-500">{linked?.email || sub.user_id.slice(0,8)}</p></TableCell><TableCell><Badge variant={statusVariant(sub.status)}>{statusLabel[sub.status] || sub.status}</Badge></TableCell><TableCell><Badge variant="outline">{sub.environment || '—'}</Badge></TableCell><TableCell className="text-xs text-slate-600">{dateFmt(sub.current_period_start)} – {dateFmt(sub.current_period_end)}</TableCell><TableCell className="text-sm">{sub.cancel_at_period_end ? 'Cancela ao fim do período' : 'Renovação automática'}</TableCell><TableCell><span className="font-mono text-xs text-slate-500">{sub.stripe_subscription_id.slice(0, 15)}…</span></TableCell></TableRow>})}{subscriptions.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-slate-500">Nenhum registro de assinatura encontrado.</TableCell></TableRow>}</TableBody></Table></div><p className="mt-4 text-xs text-slate-500">Valores de faturas, links de pagamento e histórico de tentativas dependem de uma tabela de invoices ou integração de cobrança adicional. Esta tela apresenta os dados de assinatura que existem no banco.</p></CardContent></Card>}

          {tab === 'plans' && <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{plans.map(plan => <Card key={plan.id} className="border-slate-200 shadow-sm"><CardHeader className="flex flex-row items-start justify-between"><div><CardTitle>{plan.name}</CardTitle><p className="mt-1 text-sm text-slate-500">{plan.description || 'Plano de assinatura'}</p></div><Badge variant={plan.is_active ? 'default' : 'outline'}>{plan.is_active ? 'Publicado' : 'Inativo'}</Badge></CardHeader><CardContent><p className="text-3xl font-black">{money(plan.price_monthly)}<span className="text-sm font-medium text-slate-500">/mês</span></p><div className="mt-4 space-y-2 text-sm text-slate-600"><p>Pacientes: {plan.max_patients ?? 'Ilimitados'}</p><p>Documentos/mês: {plan.max_documents_per_month ?? 'Ilimitados'}</p>{plan.price_yearly && <p>Plano anual: {money(plan.price_yearly)}</p>}</div></CardContent></Card>)}{plans.length === 0 && <Card><CardContent className="p-8 text-center text-slate-500">Nenhum plano cadastrado.</CardContent></Card>}</div>}
        </main>
      </div>
    </div>
  );
};
export default AdminPanel;
