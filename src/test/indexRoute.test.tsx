import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';

vi.mock('@/hooks/useAuth', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({ user: null, loading: false }),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
vi.mock('@/pages/Index', () => ({ default: () => <h1>Página inicial de teste</h1> }));
vi.mock('@/pages/UserLogin', () => ({ default: () => <h1>Login profissional de teste</h1> }));

afterEach(cleanup);

describe('Endereço de entrada', () => {
  it('abre a página inicial ao acessar /index, sem buscar um perfil', async () => {
    window.history.replaceState({}, '', '/index');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Página inicial de teste' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(screen.queryByRole('heading', { name: 'Login profissional de teste' })).not.toBeInTheDocument();
  });

  it('preserva os endereços personalizados dos profissionais', async () => {
    window.history.replaceState({}, '', '/profissional-teste');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Login profissional de teste' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/profissional-teste');
  });
});