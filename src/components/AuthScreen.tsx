import { useState } from 'react';
import { Lock, LogIn, UserPlus } from 'lucide-react';

interface AuthScreenProps {
  onSignIn: (email: string, password: string) => Promise<string | null>;
  onSignUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error: string | null; needsConfirmation?: boolean }>;
  onContinueOffline: () => void;
}

export function AuthScreen({
  onSignIn,
  onSignUp,
  onContinueOffline,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const err = await onSignIn(email.trim(), password);
        if (err) setError(translateAuthError(err));
      } else {
        if (!name.trim()) {
          setError('Informe seu nome para identificar seu perfil.');
          return;
        }
        const res = await onSignUp(name.trim(), email.trim(), password);
        if (res.error) {
          setError(translateAuthError(res.error));
        } else if (res.needsConfirmation) {
          setInfo(
            'Conta criada! Confira seu e-mail para confirmar o cadastro e depois clique em Entrar.'
          );
          setMode('login');
          setPassword('');
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="authPage">
      <div className="authCard">
        <div className="authBrand">
          <div className="brandLogo authLogo">
            <img src="./guimaps-logo.webp" alt="Guimaps" />
          </div>
          <h1>Central Comercial</h1>
          <p className="muted tiny">
            Entre com seu perfil para salvar suas atividades, notas privadas e acessar o
            quadro compartilhado da equipe.
          </p>
        </div>

        <div className="tabBar" role="tablist" aria-label="Acesso">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'active' : ''}
            onClick={() => {
              setMode('login');
              setError('');
              setInfo('');
            }}
          >
            <LogIn size={15} /> Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => {
              setMode('signup');
              setError('');
              setInfo('');
            }}
          >
            <UserPlus size={15} /> Criar conta
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="login-name">Seu nome</label>
              <input
                id="login-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Eduarda"
                autoFocus
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@email.com"
              autoFocus={mode === 'login'}
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Senha</label>
            <input
              id="login-password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          {error && (
            <div
              className="warn"
              style={{ background: 'var(--red-bg)', color: 'var(--red)', marginBottom: 12 }}
            >
              {error}
            </div>
          )}

          {info && (
            <div className="tip" style={{ marginBottom: 12 }}>
              {info}
            </div>
          )}

          <button
            type="submit"
            className="primary"
            style={{ width: '100%', minHeight: 44, fontSize: 14 }}
            disabled={loading}
          >
            {loading
              ? 'Conectando...'
              : mode === 'login'
              ? 'Entrar no sistema'
              : 'Criar conta e entrar'}
          </button>
        </form>

        <div className="authFoot">
          <div className="tiny muted" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
            <Lock size={12} /> Seu login fica salvo automaticamente neste navegador.
          </div>
          <button
            type="button"
            className="ghost small"
            style={{ marginTop: 8, color: 'var(--muted)' }}
            onClick={onContinueOffline}
          >
            Continuar sem login (modo local)
          </button>
        </div>
      </div>
    </div>
  );
}

function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos. Confira e tente novamente.';
  }
  if (m.includes('email not confirmed')) {
    return 'Confirme seu e-mail antes de entrar (veja a caixa de entrada ou spam).';
  }
  if (m.includes('user already registered')) {
    return 'Este e-mail já está cadastrado. Vá para a aba Entrar.';
  }
  if (m.includes('password should be at least')) {
    return 'A senha precisa ter pelo menos 6 caracteres.';
  }
  if (m.includes('rate limit')) {
    return 'Muitas tentativas em sequência. Aguarde um instante e tente novamente.';
  }
  return message;
}
