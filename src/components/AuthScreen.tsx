import { useEffect, useState } from 'react';
import { ArrowLeft, Lock, LogIn, MailCheck, RefreshCw, UserPlus } from 'lucide-react';

interface AuthScreenProps {
  onSignIn: (email: string, password: string) => Promise<string | null>;
  onSignUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error: string | null; needsConfirmation?: boolean }>;
  onResendConfirmation: (email: string) => Promise<string | null>;
  onContinueOffline: () => void;
}

export function AuthScreen({
  onSignIn,
  onSignUp,
  onResendConfirmation,
  onContinueOffline,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setTimeout(() => setResendCooldown((v) => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendCooldown]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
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
        const cleanEmail = email.trim();
        const res = await onSignUp(name.trim(), cleanEmail, password);
        if (res.error) {
          setError(translateAuthError(res.error));
        } else if (res.needsConfirmation) {
          setConfirmEmail(cleanEmail);
          setPassword('');
          setResendMsg('');
          setResendCooldown(30);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!confirmEmail || resending || resendCooldown > 0) return;
    setResending(true);
    setResendMsg('');
    try {
      const err = await onResendConfirmation(confirmEmail);
      if (err) {
        setResendMsg(`Erro ao reenviar: ${translateAuthError(err)}`);
      } else {
        setResendMsg('E-mail de confirmação reenviado! Confira sua caixa de entrada.');
        setResendCooldown(45);
      }
    } finally {
      setResending(false);
    }
  }

  // Tela dedicada de verificação de e-mail
  if (confirmEmail) {
    return (
      <div className="authPage">
        <div className="authCard authConfirmCard">
          <div className="authBrand" style={{ marginBottom: 14 }}>
            <div className="brandLogo authLogo">
              <img src="./guimaps-logo.webp" alt="Guimaps" />
            </div>
          </div>

          <div className="authMailBadge" aria-hidden="true">
            <MailCheck size={32} />
          </div>

          <h1 className="authConfirmTitle">Confirme seu e-mail</h1>
          <p className="authConfirmLead">
            Enviamos um link de verificação para:
          </p>
          <div className="authEmailPill">{confirmEmail}</div>

          <div className="authStepsBox">
            <ol>
              <li>
                Abra sua caixa de entrada (se não aparecer, confira a pasta{' '}
                <strong>Spam</strong> ou <strong>Lixo eletrônico</strong>).
              </li>
              <li>Clique no link de confirmação enviado no e-mail.</li>
              <li>Volte para esta página e entre com seu e-mail e senha.</li>
            </ol>
          </div>

          {resendMsg && (
            <div
              className={resendMsg.startsWith('Erro') ? 'warn' : 'tip'}
              style={{
                marginBottom: 12,
                textAlign: 'left',
                ...(resendMsg.startsWith('Erro')
                  ? { background: 'var(--red-bg)', color: 'var(--red)' }
                  : {}),
              }}
            >
              {resendMsg}
            </div>
          )}

          <div className="authConfirmActions">
            <button
              type="button"
              className="primary"
              style={{ width: '100%', minHeight: 44 }}
              onClick={() => {
                setEmail(confirmEmail);
                setConfirmEmail(null);
                setMode('login');
                setError('');
              }}
            >
              <LogIn size={16} /> Já confirmei, ir para o login
            </button>

            <button
              type="button"
              className="outline"
              style={{ width: '100%', minHeight: 42 }}
              disabled={resending || resendCooldown > 0}
              onClick={handleResend}
            >
              <RefreshCw size={15} />{' '}
              {resending
                ? 'Reenviando...'
                : resendCooldown > 0
                ? `Reenviar e-mail (${resendCooldown}s)`
                : 'Reenviar e-mail de confirmação'}
            </button>
          </div>

          <div className="authFoot">
            <button
              type="button"
              className="ghost small"
              style={{ color: 'var(--muted)' }}
              onClick={() => {
                setConfirmEmail(null);
                setMode('signup');
                setResendMsg('');
              }}
            >
              <ArrowLeft size={14} /> Usar outro e-mail
            </button>
          </div>
        </div>
      </div>
    );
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
          <div
            className="tiny muted"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
          >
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
