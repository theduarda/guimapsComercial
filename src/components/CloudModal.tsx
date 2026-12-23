import { useRef, useState } from 'react';
import {
  Cloud,
  Download,
  HardDrive,
  LogOut,
  Upload,
  X,
} from 'lucide-react';
import type { SupabaseConfig, UserIdentity } from '../types';
import {
  getEnvSupabaseConfig,
  getSavedSupabaseConfig,
} from '../lib/supabase';

interface CloudModalProps {
  open: boolean;
  onClose: () => void;
  user: UserIdentity;
  isCloudConfigured: boolean;
  isCloudAuthenticated: boolean;
  onSaveConfig: (cfg: SupabaseConfig | null) => Promise<void>;
  onSignIn: (email: string, password: string) => Promise<string | null>;
  onSignUp: (name: string, email: string, password: string) => Promise<string | null>;
  onSignOut: () => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
}

export function CloudModal({
  open,
  onClose,
  user,
  isCloudConfigured,
  isCloudAuthenticated,
  onSaveConfig,
  onSignIn,
  onSignUp,
  onSignOut,
  onExportBackup,
  onImportBackup,
}: CloudModalProps) {
  const envCfg = getEnvSupabaseConfig();
  const savedCfg = getSavedSupabaseConfig();

  const [tab, setTab] = useState<'account' | 'config' | 'backup'>(
    isCloudConfigured ? 'account' : 'config'
  );
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [url, setUrl] = useState(envCfg?.url || savedCfg?.url || '');
  const [anonKey, setAnonKey] = useState(envCfg?.anonKey || savedCfg?.anonKey || '');
  const [cfgError, setCfgError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const err =
        authMode === 'login'
          ? await onSignIn(email.trim(), password)
          : await onSignUp(name.trim(), email.trim(), password);
      if (err) {
        setAuthError(err);
      } else {
        setPassword('');
        if (authMode === 'login') onClose();
      }
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleConfigSave(e: React.FormEvent) {
    e.preventDefault();
    setCfgError('');
    const cleanUrl = url.trim();
    const cleanKey = anonKey.trim();
    if (!cleanUrl || !cleanKey) {
      setCfgError('Preencha a URL e a anon key do seu projeto Supabase.');
      return;
    }
    if (!cleanUrl.startsWith('https://')) {
      setCfgError('A URL do Supabase deve começar com https://');
      return;
    }
    await onSaveConfig({ url: cleanUrl, anonKey: cleanKey });
    setTab('account');
  }

  return (
    <div
      className="modalBackdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cloud-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modalCard">
        <div className="dialogHead">
          <div>
            <h2 id="cloud-modal-title">Sincronização e backup</h2>
            <p className="tiny muted" style={{ margin: '4px 0 0' }}>
              {isCloudAuthenticated
                ? `Conectado na nuvem como ${user.email}`
                : 'Modo local ativo — configure o Supabase gratuito para compartilhar entre computadores.'}
            </p>
          </div>
          <button className="dialogClose" aria-label="Fechar" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="tabBar" role="tablist">
          <button
            role="tab"
            aria-selected={tab === 'account'}
            className={tab === 'account' ? 'active' : ''}
            onClick={() => setTab('account')}
          >
            <Cloud size={14} /> Conta na nuvem
          </button>
          <button
            role="tab"
            aria-selected={tab === 'config'}
            className={tab === 'config' ? 'active' : ''}
            onClick={() => setTab('config')}
          >
            Configurar Supabase
          </button>
          <button
            role="tab"
            aria-selected={tab === 'backup'}
            className={tab === 'backup' ? 'active' : ''}
            onClick={() => setTab('backup')}
          >
            <HardDrive size={14} /> Backup local
          </button>
        </div>

        {tab === 'account' && (
          <div>
            {!isCloudConfigured ? (
              <div className="warn">
                O Supabase ainda não foi configurado. Vá para a aba{' '}
                <strong>Configurar Supabase</strong> para conectar seu projeto gratuito ou
                continue usando o modo local normalmente.
              </div>
            ) : isCloudAuthenticated ? (
              <div className="panel" style={{ margin: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <span className="badge green" style={{ marginBottom: 6 }}>
                      Sincronização em tempo real ativa
                    </span>
                    <h3 style={{ margin: 0 }}>{user.name}</h3>
                    <p className="tiny muted" style={{ margin: '2px 0 0' }}>
                      {user.email}
                    </p>
                  </div>
                  <button
                    className="danger"
                    onClick={async () => {
                      await onSignOut();
                      onClose();
                    }}
                  >
                    <LogOut size={15} /> Sair da conta
                  </button>
                </div>
                <p className="tiny muted" style={{ marginTop: 12, marginBottom: 0 }}>
                  Suas notas <strong>Privadas</strong> são protegidas por RLS no banco de dados e
                  só aparecem para o seu usuário. O quadro Kanban e as notas{' '}
                  <strong>Compartilhadas</strong> sincronizam com toda a equipe.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit}>
                <div className="filters" style={{ marginBottom: 14 }}>
                  <button
                    type="button"
                    className={`chip ${authMode === 'login' ? 'selected' : ''}`}
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                    }}
                  >
                    Entrar
                  </button>
                  <button
                    type="button"
                    className={`chip ${authMode === 'signup' ? 'selected' : ''}`}
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthError('');
                    }}
                  >
                    Criar conta da equipe
                  </button>
                </div>

                {authMode === 'signup' && (
                  <div className="field">
                    <label htmlFor="auth-name">Seu nome</label>
                    <input
                      id="auth-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex.: Rafael"
                    />
                  </div>
                )}

                <div className="field">
                  <label htmlFor="auth-email">E-mail</label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@empresa.com"
                  />
                </div>
                <div className="field">
                  <label htmlFor="auth-password">Senha</label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                  />
                </div>

                {authError && (
                  <div className="warn" style={{ background: 'var(--red-bg)', color: 'var(--red)', marginBottom: 10 }}>
                    {authError}
                  </div>
                )}

                <div className="formactions">
                  <button type="submit" className="primary" disabled={authLoading}>
                    {authLoading
                      ? 'Aguarde...'
                      : authMode === 'login'
                      ? 'Entrar e sincronizar'
                      : 'Criar conta'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {tab === 'config' && (
          <div>
            <p className="tiny muted" style={{ marginTop: 0 }}>
              1. Crie um projeto gratuito em{' '}
              <a href="https://supabase.com" target="_blank" rel="noopener noreferrer">
                supabase.com ↗
              </a>
              .<br />
              2. Execute o arquivo <code>supabase/schema.sql</code> no <strong>SQL Editor</strong>{' '}
              do painel.<br />
              3. Cole abaixo a <strong>Project URL</strong> (sem <code>/rest/v1/</code>) e a{' '}
              <strong>publishable / anon key</strong> (em <em>Project Settings → API Keys</em>).
            </p>

            {envCfg ? (
              <div className="tip">
                Este deploy já possui credenciais do Supabase definidas via variáveis de
                ambiente (<code>VITE_SUPABASE_URL</code>). Basta fazer login na aba{' '}
                <strong>Conta na nuvem</strong>.
              </div>
            ) : (
              <form onSubmit={handleConfigSave}>
                <div className="field">
                  <label htmlFor="sb-url">Project URL</label>
                  <input
                    id="sb-url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://xxxxx.supabase.co"
                  />
                </div>
                <div className="field">
                  <label htmlFor="sb-key">Publishable / Anon Public Key</label>
                  <input
                    id="sb-key"
                    value={anonKey}
                    onChange={(e) => setAnonKey(e.target.value)}
                    placeholder="sb_publishable_... ou eyJhbGciOi..."
                  />
                </div>
                {cfgError && (
                  <div className="warn" style={{ background: 'var(--red-bg)', color: 'var(--red)' }}>
                    {cfgError}
                  </div>
                )}
                <div className="formactions" style={{ justifyContent: 'space-between' }}>
                  <div>
                    {savedCfg && (
                      <button
                        type="button"
                        className="danger"
                        onClick={async () => {
                          await onSaveConfig(null);
                          setUrl('');
                          setAnonKey('');
                        }}
                      >
                        Voltar ao modo local
                      </button>
                    )}
                  </div>
                  <button type="submit" className="primary">
                    Salvar conexão Supabase
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {tab === 'backup' && (
          <div>
            <p className="tiny muted" style={{ marginTop: 0 }}>
              Exporte um arquivo <code>.json</code> com suas colunas, atividades do Kanban e
              anotações para guardar cópia de segurança ou transferir para outro computador.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="primary" onClick={onExportBackup}>
                <Download size={15} /> Exportar backup JSON
              </button>
              <button
                className="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={15} /> Importar backup JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const text = await file.text();
                  onImportBackup(text);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
