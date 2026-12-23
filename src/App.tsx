import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  AudioLines,
  BookOpen,
  Compass,
  DollarSign,
  KanbanSquare,
  LogOut,
  NotebookPen,
  X,
} from 'lucide-react';
import rawData from './data/manualData.json';
import type {
  AudioItem,
  GuideCardItem,
  KanbanCard,
  KanbanColumn,
  ManualData,
  NoteItem,
  PageKey,
  ReplyItem,
  SupabaseConfig,
  UserIdentity,
} from './types';
import {
  getActiveSupabaseConfig,
  getSupabaseClient,
  saveSupabaseConfig,
} from './lib/supabase';
import {
  DEFAULT_COLUMNS,
  fromDbCard,
  fromDbColumn,
  fromDbNote,
  loadLocalBoard,
  loadLocalNotes,
  loadLocalPrefs,
  saveLocalBoard,
  saveLocalNotes,
  saveLocalPrefs,
  toDbCard,
  toDbNote,
} from './lib/workspaceStore';
import {
  copyToClipboard,
  downloadFile,
  placeholders,
  slugifyOwnerId,
  uid,
} from './lib/utils';
import { KanbanView } from './components/KanbanView';
import { NotesView } from './components/NotesView';
import {
  buildDefaultGuideCards,
  loadGuideCards,
  saveGuideCards,
} from './lib/guideCardsStore';
import { CloudModal } from './components/CloudModal';
import { AuthScreen } from './components/AuthScreen';
import { SalesGuideView } from './components/SalesGuideView';
import { ServiceGuideView } from './components/ServiceGuideView';
import {
  AudioView,
  EditMessageModal,
  PricesView,
} from './components/ManualViews';

const DATA = rawData as ManualData;

interface EditingItem {
  title: string;
  shortcut?: string;
  baseText: string;
  originalText: string;
}

export default function App() {
  const [page, setPage] = useState<PageKey>('board');
  const [prefs, setPrefs] = useState(() => loadLocalPrefs());

  // Supabase state
  const [cloudConfigured, setCloudConfigured] = useState(() => !!getActiveSupabaseConfig());
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState(() => !getActiveSupabaseConfig());
  const [skipAuth, setSkipAuth] = useState(() => {
    try {
      return sessionStorage.getItem('guimaps-skip-auth') === '1';
    } catch {
      return false;
    }
  });
  const [cloudModalOpen, setCloudModalOpen] = useState(false);

  // Modals
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileDraft, setProfileDraft] = useState('');
  const [editingItem, setEditingItem] = useState<EditingItem | null>(null);

  // Toast
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 3200);
  }, []);

  const isCloud = Boolean(cloudConfigured && session?.user);

  const user: UserIdentity = useMemo(() => {
    if (isCloud && session?.user) {
      const metaName =
        (session.user.user_metadata?.name as string | undefined)?.trim() ||
        session.user.email?.split('@')[0] ||
        'Vendedor';
      return {
        id: session.user.id,
        name: metaName,
        email: session.user.email,
        isCloud: true,
      };
    }
    const localName = prefs.seller.trim();
    return {
      id: slugifyOwnerId(localName),
      name: localName || 'Você',
      isCloud: false,
    };
  }, [isCloud, session, prefs.seller]);

  // Board, Notes & Guide Cards state
  const [columns, setColumns] = useState<KanbanColumn[]>(() => loadLocalBoard().columns);
  const [cards, setCards] = useState<KanbanCard[]>(() => loadLocalBoard().cards);
  const [guideCards, setGuideCards] = useState<GuideCardItem[]>(() => loadGuideCards(DATA));
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    const p = loadLocalPrefs();
    return loadLocalNotes(slugifyOwnerId(p.seller), p.seller || 'Você');
  });

  // Sync auth session on mount or when config changes
  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) {
      setSession(null);
      setAuthChecked(true);
      return;
    }
    let mounted = true;
    setAuthChecked(false);
    sb.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setAuthChecked(true);
    });
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setAuthChecked(true);
      if (nextSession) {
        setSkipAuth(false);
        try {
          sessionStorage.removeItem('guimaps-skip-auth');
        } catch {
          // ignore
        }
      }
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [cloudConfigured]);

  // Fetch cloud data & subscribe to realtime when authenticated
  const refreshCloudData = useCallback(async () => {
    const sb = getSupabaseClient();
    if (!sb || !session?.user) return;
    try {
      const [colRes, cardRes, noteRes] = await Promise.all([
        sb.from('kanban_columns').select('*').order('position', { ascending: true }),
        sb.from('kanban_cards').select('*').order('position', { ascending: true }),
        sb.from('notes').select('*').order('updated_at', { ascending: false }),
      ]);
      if (colRes.error) throw colRes.error;
      if (cardRes.error) throw cardRes.error;
      if (noteRes.error) throw noteRes.error;

      if (colRes.data && colRes.data.length > 0) {
        setColumns(colRes.data.map(fromDbColumn));
      } else {
        // Seed default columns if table is empty
        await sb.from('kanban_columns').insert(DEFAULT_COLUMNS);
        setColumns(DEFAULT_COLUMNS);
      }
      setCards((cardRes.data || []).map(fromDbCard));
      setNotes((noteRes.data || []).map(fromDbNote));
    } catch (err) {
      console.error(err);
      showToast('Erro ao carregar dados do Supabase. Verifique o schema SQL.');
    }
  }, [session?.user, showToast]);

  useEffect(() => {
    if (!isCloud) {
      const local = loadLocalBoard();
      setColumns(local.columns);
      setCards(local.cards);
      setNotes(loadLocalNotes(user.id, user.name));
      return;
    }
    refreshCloudData();

    const sb = getSupabaseClient();
    if (!sb) return;
    const channel = sb
      .channel('guimaps-comercial-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'kanban_columns' },
        () => refreshCloudData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'kanban_cards' },
        () => refreshCloudData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notes' },
        () => refreshCloudData()
      )
      .subscribe();

    return () => {
      sb.removeChannel(channel);
    };
  }, [isCloud, refreshCloudData, user.id, user.name]);

  // Persist local board & notes when in local mode
  const persistLocalBoard = useCallback((nextCols: KanbanColumn[], nextCards: KanbanCard[]) => {
    saveLocalBoard({ columns: nextCols, cards: nextCards });
  }, []);

  const persistLocalNotes = useCallback((nextNotes: NoteItem[]) => {
    saveLocalNotes(nextNotes);
  }, []);

  // Preferences (seller + favorites)
  const updatePrefs = useCallback(
    (next: typeof prefs) => {
      setPrefs(next);
      saveLocalPrefs(next);
    },
    []
  );

  const handleToggleFav = useCallback(
    (id: string) => {
      const exists = prefs.favorites.includes(id);
      const favorites = exists
        ? prefs.favorites.filter((x) => x !== id)
        : [...prefs.favorites, id];
      updatePrefs({ ...prefs, favorites });
    },
    [prefs, updatePrefs]
  );

  // Manual message copy/edit helpers
  const activeSellerName = useMemo(
    () => (isCloud ? user.name : prefs.seller.trim()),
    [isCloud, user.name, prefs.seller]
  );

  const personalize = useCallback(
    (r: ReplyItem) => {
      return r.id === 'COM-QR-001' && activeSellerName
        ? r.text.replaceAll('[NOME]', activeSellerName)
        : r.text;
    },
    [activeSellerName]
  );

  const handleCopyText = useCallback(
    async (text: string, isTemplate = false) => {
      if (await copyToClipboard(text)) {
        showToast(
          isTemplate
            ? 'Modelo original copiado para configuração. Revise os campos antes de enviar.'
            : 'Mensagem copiada! Cole no WhatsApp.'
        );
        return true;
      }
      showToast('Cópia bloqueada pelo navegador. Selecione o texto na janela.');
      return false;
    },
    [showToast]
  );

  const handleCopyReply = useCallback(
    async (r: ReplyItem) => {
      const text = personalize(r);
      if (placeholders(text).length > 0) {
        setEditingItem({
          title: r.title,
          shortcut: r.shortcut,
          baseText: text,
          originalText: r.text,
        });
        return;
      }
      if (!(await handleCopyText(text))) {
        setEditingItem({
          title: r.title,
          shortcut: r.shortcut,
          baseText: text,
          originalText: r.text,
        });
      }
    },
    [personalize, handleCopyText]
  );

  const handleEditReply = useCallback(
    (r: ReplyItem) => {
      setEditingItem({
        title: r.title,
        shortcut: r.shortcut,
        baseText: personalize(r),
        originalText: r.text,
      });
    },
    [personalize]
  );

  const handleCopyLink = useCallback(
    async (url: string) => {
      if (await copyToClipboard(url)) {
        showToast('Link oficial copiado.');
      } else {
        showToast('Cópia bloqueada. Abra o passeio e copie seu endereço.');
      }
    },
    [showToast]
  );

  const handleCopyAudio = useCallback(
    async (a: AudioItem) => {
      if (!(await handleCopyText(a.text))) {
        setEditingItem({
          title: a.name,
          baseText: a.text,
          originalText: a.text,
        });
      }
    },
    [handleCopyText]
  );

  // ---------- Kanban Actions ----------
  const handleAddColumn = useCallback(
    async (title: string, color: string) => {
      const newCol: KanbanColumn = {
        id: isCloud ? `col-${uid('c').slice(0, 8)}` : `col-${Date.now()}`,
        title,
        color,
        position: columns.length,
      };
      const next = [...columns, newCol];
      setColumns(next);
      if (isCloud) {
        const sb = getSupabaseClient();
        const { error } = await sb!.from('kanban_columns').insert(newCol);
        if (error) {
          showToast('Erro ao criar coluna na nuvem.');
          refreshCloudData();
          return;
        }
      } else {
        persistLocalBoard(next, cards);
      }
      showToast(`Coluna "${title}" criada.`);
    },
    [isCloud, columns, cards, persistLocalBoard, refreshCloudData, showToast]
  );

  const handleRenameColumn = useCallback(
    async (id: string, title: string) => {
      const next = columns.map((c) => (c.id === id ? { ...c, title } : c));
      setColumns(next);
      if (isCloud) {
        const sb = getSupabaseClient();
        const { error } = await sb!.from('kanban_columns').update({ title }).eq('id', id);
        if (error) {
          showToast('Erro ao renomear coluna.');
          refreshCloudData();
        }
      } else {
        persistLocalBoard(next, cards);
      }
    },
    [isCloud, columns, cards, persistLocalBoard, refreshCloudData, showToast]
  );

  const handleDeleteColumn = useCallback(
    async (id: string) => {
      const nextCols = columns.filter((c) => c.id !== id).map((c, i) => ({ ...c, position: i }));
      const nextCards = cards.filter((c) => c.columnId !== id);
      setColumns(nextCols);
      setCards(nextCards);
      if (isCloud) {
        const sb = getSupabaseClient();
        const { error } = await sb!.from('kanban_columns').delete().eq('id', id);
        if (error) {
          showToast('Erro ao excluir coluna.');
          refreshCloudData();
          return;
        }
      } else {
        persistLocalBoard(nextCols, nextCards);
      }
      showToast('Coluna removida.');
    },
    [isCloud, columns, cards, persistLocalBoard, refreshCloudData, showToast]
  );

  const handleCreateCard = useCallback(
    async (card: KanbanCard) => {
      const next = [...cards, card];
      setCards(next);
      if (isCloud) {
        const sb = getSupabaseClient();
        const { error } = await sb!.from('kanban_cards').insert(toDbCard(card));
        if (error) {
          showToast('Erro ao salvar atividade na nuvem.');
          refreshCloudData();
          return;
        }
      } else {
        persistLocalBoard(columns, next);
      }
      showToast('Atividade adicionada.');
    },
    [isCloud, cards, columns, persistLocalBoard, refreshCloudData, showToast]
  );

  const handleUpdateCard = useCallback(
    async (card: KanbanCard) => {
      const next = cards.map((c) => (c.id === card.id ? card : c));
      setCards(next);
      if (isCloud) {
        const sb = getSupabaseClient();
        const { error } = await sb!
          .from('kanban_cards')
          .update(toDbCard(card))
          .eq('id', card.id);
        if (error) {
          showToast('Erro ao atualizar atividade.');
          refreshCloudData();
          return;
        }
      } else {
        persistLocalBoard(columns, next);
      }
      showToast('Atividade atualizada.');
    },
    [isCloud, cards, columns, persistLocalBoard, refreshCloudData, showToast]
  );

  const handleDeleteCard = useCallback(
    async (cardId: string) => {
      const next = cards.filter((c) => c.id !== cardId);
      setCards(next);
      if (isCloud) {
        const sb = getSupabaseClient();
        const { error } = await sb!.from('kanban_cards').delete().eq('id', cardId);
        if (error) {
          showToast('Erro ao excluir atividade.');
          refreshCloudData();
          return;
        }
      } else {
        persistLocalBoard(columns, next);
      }
      showToast('Atividade excluída.');
    },
    [isCloud, cards, columns, persistLocalBoard, refreshCloudData, showToast]
  );

  const handleMoveCard = useCallback(
    async (cardId: string, targetColumnId: string) => {
      const target = cards.find((c) => c.id === cardId);
      if (!target || target.columnId === targetColumnId) return;
      const newPos = cards.filter((c) => c.columnId === targetColumnId).length;
      const updated: KanbanCard = {
        ...target,
        columnId: targetColumnId,
        position: newPos,
        updatedAt: new Date().toISOString(),
      };
      const next = cards.map((c) => (c.id === cardId ? updated : c));
      setCards(next);
      if (isCloud) {
        const sb = getSupabaseClient();
        const { error } = await sb!
          .from('kanban_cards')
          .update({ column_id: targetColumnId, position: newPos })
          .eq('id', cardId);
        if (error) {
          showToast('Erro ao mover cartão.');
          refreshCloudData();
        }
      } else {
        persistLocalBoard(columns, next);
      }
    },
    [isCloud, cards, columns, persistLocalBoard, refreshCloudData, showToast]
  );

  // ---------- Notes Actions ----------
  const handleSaveNote = useCallback(
    async (note: NoteItem) => {
      const exists = notes.some((n) => n.id === note.id);
      const next = exists
        ? notes.map((n) => (n.id === note.id ? note : n))
        : [note, ...notes];
      setNotes(next);
      if (isCloud) {
        const sb = getSupabaseClient();
        const payload = toDbNote(note);
        const res = exists
          ? await sb!.from('notes').update(payload).eq('id', note.id)
          : await sb!.from('notes').insert(payload);
        if (res.error) {
          showToast('Erro ao salvar nota na nuvem.');
          refreshCloudData();
          return;
        }
      } else {
        persistLocalNotes(next);
      }
      showToast(
        note.visibility === 'shared'
          ? 'Nota compartilhada salva.'
          : 'Nota privada salva.'
      );
    },
    [isCloud, notes, persistLocalNotes, refreshCloudData, showToast]
  );

  const handleDeleteNote = useCallback(
    async (noteId: string) => {
      const next = notes.filter((n) => n.id !== noteId);
      setNotes(next);
      if (isCloud) {
        const sb = getSupabaseClient();
        const { error } = await sb!.from('notes').delete().eq('id', noteId);
        if (error) {
          showToast('Erro ao excluir nota.');
          refreshCloudData();
          return;
        }
      } else {
        persistLocalNotes(next);
      }
      showToast('Nota excluída.');
    },
    [isCloud, notes, persistLocalNotes, refreshCloudData, showToast]
  );

  // ---------- Guide Cards Actions ----------
  const handleSaveGuideCard = useCallback(
    (card: GuideCardItem) => {
      const exists = guideCards.some((c) => c.id === card.id);
      const next = exists
        ? guideCards.map((c) => (c.id === card.id ? card : c))
        : [card, ...guideCards];
      setGuideCards(next);
      saveGuideCards(next);
      showToast(exists ? 'Card atualizado no guia.' : 'Novo card adicionado ao guia.');
    },
    [guideCards, showToast]
  );

  const handleDeleteGuideCard = useCallback(
    (id: string) => {
      const next = guideCards.filter((c) => c.id !== id);
      setGuideCards(next);
      saveGuideCards(next);
      showToast('Card excluído do guia.');
    },
    [guideCards, showToast]
  );

  const handleResetGuideCards = useCallback(() => {
    const defaults = buildDefaultGuideCards(DATA);
    setGuideCards(defaults);
    saveGuideCards(defaults);
    showToast('Guia de atendimento restaurado ao padrão.');
  }, [showToast]);

  const personalizeGuideText = useCallback(
    (card: GuideCardItem) => {
      return activeSellerName ? card.text.replaceAll('[NOME]', activeSellerName) : card.text;
    },
    [activeSellerName]
  );

  const handleCopyGuideCard = useCallback(
    async (card: GuideCardItem) => {
      const text = personalizeGuideText(card);
      if (placeholders(text).length > 0) {
        setEditingItem({
          title: card.title,
          shortcut: card.shortcut,
          baseText: text,
          originalText: card.text,
        });
        return;
      }
      if (!(await handleCopyText(text))) {
        setEditingItem({
          title: card.title,
          shortcut: card.shortcut,
          baseText: text,
          originalText: card.text,
        });
      }
    },
    [personalizeGuideText, handleCopyText]
  );

  const handlePersonalizeGuideCard = useCallback(
    (card: GuideCardItem) => {
      setEditingItem({
        title: card.title,
        shortcut: card.shortcut,
        baseText: personalizeGuideText(card),
        originalText: card.text,
      });
    },
    [personalizeGuideText]
  );

  // ---------- Cloud Auth / Backup Actions ----------
  const handleSaveConfig = async (cfg: SupabaseConfig | null) => {
    saveSupabaseConfig(cfg);
    setCloudConfigured(Boolean(cfg));
    showToast(
      cfg ? 'Configuração Supabase salva! Agora entre na sua conta.' : 'Modo local reativado.'
    );
  };

  const handleSignIn = async (email: string, password: string) => {
    const sb = getSupabaseClient();
    if (!sb) return 'Supabase não configurado.';
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return error.message;
    showToast('Conectado à nuvem!');
    return null;
  };

  const handleSignUpWithDetails = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ error: string | null; needsConfirmation?: boolean }> => {
    const sb = getSupabaseClient();
    if (!sb) return { error: 'Supabase não configurado.' };
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { error: error.message };
    if (data.session) {
      showToast(`Bem-vindo(a), ${name}!`);
      return { error: null, needsConfirmation: false };
    }
    return { error: null, needsConfirmation: true };
  };

  const handleSignUp = async (name: string, email: string, password: string) => {
    const res = await handleSignUpWithDetails(name, email, password);
    if (res.error) return res.error;
    if (res.needsConfirmation) {
      showToast('Conta criada! Se necessário, confirme seu e-mail para entrar.');
    }
    return null;
  };

  const handleResendConfirmation = async (email: string): Promise<string | null> => {
    const sb = getSupabaseClient();
    if (!sb) return 'Supabase não configurado.';
    const { error } = await sb.auth.resend({
      type: 'signup',
      email,
    });
    return error ? error.message : null;
  };

  const handleSignOut = async () => {
    const sb = getSupabaseClient();
    if (sb) await sb.auth.signOut();
    setSession(null);
    setSkipAuth(false);
    try {
      sessionStorage.removeItem('guimaps-skip-auth');
    } catch {
      // ignore
    }
    showToast('Você saiu da conta na nuvem.');
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'guimaps-comercial',
      version: 2,
      exportedAt: new Date().toISOString(),
      columns,
      cards,
      notes,
      guideCards,
    };
    downloadFile(
      `guimaps-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    showToast('Backup JSON exportado.');
  };

  const handleImportBackup = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed.columns) || !Array.isArray(parsed.cards) || !Array.isArray(parsed.notes)) {
        showToast('Arquivo inválido. Use um backup gerado por este sistema.');
        return;
      }
      if (isCloud) {
        showToast('Para importar backup, volte ao modo local primeiro.');
        return;
      }
      setColumns(parsed.columns);
      setCards(parsed.cards);
      setNotes(parsed.notes);
      persistLocalBoard(parsed.columns, parsed.cards);
      persistLocalNotes(parsed.notes);
      if (Array.isArray(parsed.guideCards)) {
        setGuideCards(parsed.guideCards);
        saveGuideCards(parsed.guideCards);
      }
      showToast('Backup importado com sucesso!');
    } catch {
      showToast('Não foi possível ler o arquivo JSON.');
    }
  };

  // Navigation items
  const visibleNoteCount = notes.filter(
    (n) => n.visibility === 'shared' || n.ownerId === user.id
  ).length;

  const orgMenu: { key: PageKey; label: string; icon: typeof KanbanSquare; count?: number }[] = [
    { key: 'board', label: 'Atividades', icon: KanbanSquare, count: cards.length },
    { key: 'notes', label: 'Bloco de notas', icon: NotebookPen, count: visibleNoteCount },
  ];

  const manualMenu: { key: PageKey; label: string; icon: typeof BookOpen; count?: number }[] = [
    { key: 'sales-guide', label: 'Guia de Vendas', icon: Compass },
    {
      key: 'guide',
      label: 'Guia de atendimento',
      icon: BookOpen,
      count: guideCards.length,
    },
    { key: 'prices', label: 'Combos e valores', icon: DollarSign },
    { key: 'audio', label: 'Roteiros de áudio', icon: AudioLines, count: DATA.audios.length },
  ];

  const allMenu = [...orgMenu, ...manualMenu];
  const currentLabel = allMenu.find((m) => m.key === page)?.label || 'Atividades';

  const navigate = (next: PageKey) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (cloudConfigured && !authChecked) {
    return (
      <div className="authPage">
        <div className="authCard" style={{ textAlign: 'center', padding: '38px 28px' }}>
          <div className="brandLogo authLogo" style={{ margin: '0 auto 6px' }}>
            <img src="./guimaps-logo.webp" alt="Guimaps" />
          </div>
          <p className="muted" style={{ margin: 0 }}>
            Verificando seu acesso...
          </p>
        </div>
      </div>
    );
  }

  if (cloudConfigured && !session && !skipAuth) {
    return (
      <AuthScreen
        onSignIn={handleSignIn}
        onSignUp={handleSignUpWithDetails}
        onResendConfirmation={handleResendConfirmation}
        onContinueOffline={() => {
          setSkipAuth(true);
          try {
            sessionStorage.setItem('guimaps-skip-auth', '1');
          } catch {
            // ignore
          }
        }}
      />
    );
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandLogo">
            <img src="./guimaps-logo.webp" alt="Guimaps" />
          </div>
          <small>Central comercial</small>
        </div>

        <nav className="nav" aria-label="Menu principal">
          <div className="navlabel">Organização</div>
          {orgMenu.map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              className={page === key ? 'active' : ''}
              aria-current={page === key ? 'page' : undefined}
              onClick={() => navigate(key)}
            >
              <span className="navicon">
                <Icon size={17} />
              </span>
              {label}
              {count !== undefined && <span className="count">{count}</span>}
            </button>
          ))}

          <div className="navlabel" style={{ marginTop: 10 }}>
            Manual de vendas
          </div>
          {manualMenu.map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              className={page === key ? 'active' : ''}
              aria-current={page === key ? 'page' : undefined}
              onClick={() => navigate(key)}
            >
              <span className="navicon">
                <Icon size={17} />
              </span>
              {label}
              {count !== undefined && <span className="count">{count}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebarbottom">
          <strong>Central comercial · v2.0</strong>
          <br />
          Catálogo consultado em 19/12/2026.
          <br />
          <a
            href="https://www.guimaps.com.br/joao-pessoa/passeios"
            target="_blank"
            rel="noopener noreferrer"
          >
            Catálogo oficial ↗
          </a>
          <br />
          Valide preços e disponibilidade antes de cotar.
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="path">
            <img className="mobileLogo" src="./guimaps-logo.webp" alt="Guimaps" />
            <span>{currentLabel}</span>
          </div>
          <div className="desktopprofile">
            <button
              className={`statusPill ${isCloud ? 'cloud' : ''}`}
              onClick={() => setCloudModalOpen(true)}
              title="Gerenciar sincronização Supabase e backup"
            >
              <span className={`statusDot ${isCloud ? 'cloud' : ''}`} />
              <span className="hideMobile">
                {isCloud ? 'Nuvem ativa' : 'Entrar / Nuvem'}
              </span>
            </button>
            <button
              className="outline small"
              onClick={() => {
                setProfileDraft(activeSellerName);
                setProfileOpen(true);
              }}
            >
              {activeSellerName ? `Perfil: ${activeSellerName}` : 'Definir vendedor'}
            </button>
            {isCloud && (
              <button
                className="ghost small"
                onClick={handleSignOut}
                title="Sair da conta"
                aria-label="Sair da conta"
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        </header>

        <nav className="mobileNav" aria-label="Menu móvel">
          {allMenu.map(({ key, label }) => (
            <button
              key={key}
              className={page === key ? 'active' : ''}
              onClick={() => navigate(key)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="content">
          {page === 'board' && (
            <KanbanView
              columns={columns}
              cards={cards}
              user={user}
              isCloud={isCloud}
              onAddColumn={handleAddColumn}
              onRenameColumn={handleRenameColumn}
              onDeleteColumn={handleDeleteColumn}
              onCreateCard={handleCreateCard}
              onUpdateCard={handleUpdateCard}
              onDeleteCard={handleDeleteCard}
              onMoveCard={handleMoveCard}
              onOpenCloud={() => setCloudModalOpen(true)}
            />
          )}

          {page === 'notes' && (
            <NotesView
              notes={notes}
              user={user}
              isCloud={isCloud}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onOpenCloud={() => setCloudModalOpen(true)}
            />
          )}

          {page === 'sales-guide' && (
            <SalesGuideView
              data={DATA}
              onCopyLink={handleCopyLink}
              onCopyText={handleCopyText}
              onPersonalize={(title, text, shortcut) =>
                setEditingItem({
                  title,
                  shortcut,
                  baseText: text,
                  originalText: text,
                })
              }
            />
          )}

          {page === 'guide' && (
            <ServiceGuideView
              cards={guideCards}
              favorites={prefs.favorites}
              onToggleFav={handleToggleFav}
              onSaveCard={handleSaveGuideCard}
              onDeleteCard={handleDeleteGuideCard}
              onResetDefaults={handleResetGuideCards}
              onCopyCard={handleCopyGuideCard}
              onPersonalizeCard={handlePersonalizeGuideCard}
              onCopyLink={handleCopyLink}
            />
          )}

          {page === 'prices' && (
            <PricesView
              data={DATA}
              favorites={prefs.favorites}
              onToggleFav={handleToggleFav}
              onCopy={handleCopyReply}
              onEdit={handleEditReply}
              onCopyLink={handleCopyLink}
            />
          )}

          {page === 'audio' && (
            <AudioView audios={DATA.audios} onCopyAudio={handleCopyAudio} />
          )}
        </div>
      </main>

      {editingItem && (
        <EditMessageModal
          key={`${editingItem.title}-${editingItem.originalText.slice(0, 20)}`}
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onCopyText={handleCopyText}
        />
      )}

      {profileOpen && (
        <div
          className="modalBackdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setProfileOpen(false);
          }}
        >
          <div className="modalCard narrow">
            <div className="dialogHead">
              <h2>Identificação do vendedor</h2>
              <button
                className="dialogClose"
                aria-label="Fechar"
                onClick={() => setProfileOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="muted tiny" style={{ marginTop: 0 }}>
              Personaliza automaticamente a saudação inicial e identifica suas notas privadas
              no modo local.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const nextName = profileDraft.trim();
                if (isCloud) {
                  const sb = getSupabaseClient();
                  if (sb && nextName) {
                    const { data, error } = await sb.auth.updateUser({
                      data: { name: nextName },
                    });
                    if (error) {
                      showToast('Erro ao atualizar nome no perfil.');
                      return;
                    }
                    if (data.user) {
                      setSession((prev) => (prev ? { ...prev, user: data.user! } : prev));
                    }
                  }
                } else {
                  updatePrefs({ ...prefs, seller: nextName });
                }
                setProfileOpen(false);
                showToast('Perfil atualizado.');
              }}
            >
              <div className="field">
                <label htmlFor="profile-name">Nome do vendedor</label>
                <input
                  id="profile-name"
                  maxLength={80}
                  value={profileDraft}
                  onChange={(e) => setProfileDraft(e.target.value)}
                  placeholder="Ex.: Rafael"
                  autoFocus
                />
              </div>
              <div className="formactions">
                <button type="submit" className="primary">
                  Salvar identificação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CloudModal
        open={cloudModalOpen}
        onClose={() => setCloudModalOpen(false)}
        user={user}
        isCloudConfigured={cloudConfigured}
        isCloudAuthenticated={isCloud}
        onSaveConfig={handleSaveConfig}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
        onSignOut={handleSignOut}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
