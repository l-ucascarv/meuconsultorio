import { friendlyError } from '@/lib/friendlyError';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { GoogleSignInButton } from '@/components/psicodoc/GoogleSignInButton';
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';

const emailSchema = z.string().email('E-mail inválido');
const passwordSchema = z.string().min(6, 'Senha deve ter pelo menos 6 caracteres');
const nameSchema = z.string().min(2, 'Nome deve ter pelo menos 2 caracteres');

const formatCRP = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  return digits.slice(0, 2) + '/' + digits.slice(2);
};

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [crp, setCrp] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; name?: string; crp?: string; consent?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  
  const { signIn, signUp, user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && user) {
      navigate('/app');
    }
  }, [user, loading, navigate]);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string; name?: string; crp?: string; consent?: string } = {};
    
    try {
      emailSchema.parse(email);
    } catch (e) {
      if (e instanceof z.ZodError) {
        newErrors.email = e.errors[0].message;
      }
    }
    
    try {
      passwordSchema.parse(password);
    } catch (e) {
      if (e instanceof z.ZodError) {
        newErrors.password = e.errors[0].message;
      }
    }
    
    if (!isLogin) {
      try {
        nameSchema.parse(name);
      } catch (e) {
        if (e instanceof z.ZodError) {
          newErrors.name = e.errors[0].message;
        }
      }

      if (!crp.trim()) {
        newErrors.crp = 'O CRP é obrigatório para profissionais de psicologia.';
      } else if (crp.trim().length < 4) {
        newErrors.crp = 'Informe um CRP válido (ex: 06/123456).';
      }

      if (!consentChecked) {
        newErrors.consent = 'Você precisa autorizar o uso dos dados para criar a conta.';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast({
              title: 'Erro no login',
              description: 'E-mail ou senha incorretos.',
              variant: 'destructive',
            });
          } else {
            toast({
              title: 'Erro no login',
              description: error.message,
              variant: 'destructive',
            });
          }
        } else {
          toast({
            title: 'Bem-vindo!',
            description: 'Login realizado com sucesso.',
          });
        }
      } else {
        const { error, userId } = await signUp(email, password, name, crp.trim(), specialty.trim());
        if (error) {
          if (error.message.includes('User already registered')) {
            toast({
              title: 'Erro no cadastro',
              description: 'Este e-mail já está cadastrado.',
              variant: 'destructive',
            });
          } else {
            toast({
              title: 'Erro no cadastro',
              description: error.message,
              variant: 'destructive',
            });
          }
        } else {
          if (userId) {
            // Consentimento já foi marcado no formulário de cadastro: persiste no banco.
            await supabase
              .from('profiles')
              .update({ consent_accepted: true })
              .eq('user_id', userId);
          }

          toast({
            title: 'Verifique seu e-mail!',
            description: 'Enviamos um link de confirmação para ' + email + '. Confirme seu e-mail para ativar sua conta.',
            duration: 10000,
          });
          setIsLogin(true);
          setEmail('');
          setPassword('');
          setName('');
          setCrp('');
          setSpecialty('');
          setConsentChecked(false);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#f6f7fb]">
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.38),transparent_38%),radial-gradient(circle_at_90%_80%,rgba(16,185,129,0.18),transparent_35%)]" />
        <div className="relative flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10"><svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v6h5M9 14h6M9 18h6"/></svg></div><span className="text-xl font-bold">Meu Consultório</span></div>
        <div className="relative max-w-xl"><span className="mb-5 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-indigo-100">GESTÃO CLÍNICA EM UM SÓ LUGAR</span><h2 className="text-4xl font-bold leading-tight xl:text-5xl">Mais tempo para cuidar. Menos tempo com burocracia.</h2><p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">Organize sua rotina, acompanhe seus pacientes e produza documentos psicológicos com apoio de inteligência artificial.</p><div className="mt-10 grid grid-cols-2 gap-3 text-sm text-slate-200"><div className="rounded-2xl border border-white/10 bg-white/5 p-4">Documentos com estrutura profissional</div><div className="rounded-2xl border border-white/10 bg-white/5 p-4">Agenda e gestão em um só painel</div></div></div>
        <p className="relative text-xs text-slate-400">Privacidade, organização e praticidade para sua atuação.</p>
      </aside>
      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-8 lg:text-left">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-black text-foreground">Meu Consultório</h1>
          <p className="text-muted-foreground mt-2">
            Documentos psicológicos em conformidade com o CFP
          </p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-3xl shadow-xl p-8">
          <h2 className="text-xl font-bold text-center mb-6">
            {isLogin ? 'Entrar na sua conta' : 'Criar nova conta'}
          </h2>

          <div className="flex flex-col items-center gap-3 mb-6">
            <GoogleSignInButton disabled={isLoading} />
            <button type="button" onClick={() => setShowEmailForm(!showEmailForm)}
              aria-expanded={showEmailForm} aria-controls="email-login-form"
              className="w-full py-3 px-4 rounded-xl border border-border bg-background font-semibold hover:bg-muted transition-all"
              disabled={isLoading}>
              {showEmailForm ? 'Ocultar formulário de e-mail' : 'Entrar com e-mail'}
            </button>
          </div>
          {showEmailForm && <form id="email-login-form" onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <label htmlFor="auth-name" className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">
                  Nome Completo
                </label>
                <input id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome profissional"
                  className={`w-full px-4 py-3 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all ${
                    errors.name ? 'border-destructive' : 'border-border'
                  }`}
                  disabled={isLoading}
                />
                {errors.name && (
                  <p className="text-destructive text-xs ml-1">{errors.name}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="auth-email" className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">
                E-mail
              </label>
              <input id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className={`w-full px-4 py-3 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all ${
                  errors.email ? 'border-destructive' : 'border-border'
                }`}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-destructive text-xs ml-1">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="auth-password" className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">
                Senha
              </label>
              <input id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full px-4 py-3 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all ${
                  errors.password ? 'border-destructive' : 'border-border'
                }`}
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-destructive text-xs ml-1">{errors.password}</p>
              )}
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <label htmlFor="auth-crp" className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">
                  CRP (Obrigatório)
                </label>
                <input id="auth-crp"
                  type="text"
                  value={crp}
                  onChange={(e) => setCrp(formatCRP(e.target.value))}
                  placeholder="Ex: 06/123456"
                  maxLength={9}
                  className={`w-full px-4 py-3 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all ${
                    errors.crp ? 'border-destructive' : 'border-border'
                  }`}
                  disabled={isLoading}
                />
                {errors.crp && (
                  <p className="text-destructive text-xs ml-1">{errors.crp}</p>
                )}
              </div>
            )}

            {!isLogin && (
              <div className="space-y-2">
                <label htmlFor="auth-specialty" className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">
                  Especialidade (Opcional)
                </label>
                <input id="auth-specialty"
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Ex: Psicologia Clínica"
                  className="w-full px-4 py-3 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all border-border"
                  disabled={isLoading}
                />
              </div>
            )}

            {!isLogin && (
              <div className="space-y-2">
                <div className="bg-muted rounded-xl p-4 text-xs text-muted-foreground space-y-2">
                  <p className="font-semibold text-foreground text-sm">Autorização de uso de dados</p>
                  <p>
                    Para criar sua conta, precisamos do seu consentimento para usar seus dados (nome, e-mail, CRP e
                    especialidade) conforme a LGPD.
                  </p>
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-border accent-primary"
                    disabled={isLoading}
                  />
                  <span className="text-xs text-foreground leading-relaxed">
                    Li e concordo com os <strong>Termos de Uso</strong> e a <strong>Política de Privacidade</strong>,
                    autorizando o uso dos meus dados.
                  </span>
                </label>

                {errors.consent && (
                  <p className="text-destructive text-xs ml-1">{errors.consent}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-primary text-primary-foreground font-bold rounded-xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Aguarde...
                </span>
              ) : isLogin ? (
                'Entrar'
              ) : (
                'Criar conta'
              )}
            </button>
          </form>}

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setShowEmailForm(true);
                setErrors({});
              }}
              className="text-primary font-medium hover:underline"
              disabled={isLoading}
            >
              {isLogin ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Entre'}
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-muted-foreground text-sm mt-6">
          Ao continuar, você concorda com nossos{' '}
          <a href="#" className="text-primary hover:underline">Termos de Uso</a>
          {' '}e{' '}
          <a href="#" className="text-primary hover:underline">Política de Privacidade</a>
        </p>
      </div>
      </main>
    </div>
  );
};

export default Auth;
