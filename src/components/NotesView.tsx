import { useMemo, useState } from 'react';
import {
  Globe,
  Lock,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  NoteColor,
  NoteItem,
  NoteVisibility,
  UserIdentity,
} from '../types';
import { formatDateTime, norm, uid } from '../lib/utils';

interface NotesViewProps {
  notes: NoteItem[];
  user: UserIdentity;
  isCloud: boolean;
  onSaveNote: (note: NoteItem) => void;
  onDeleteNote: (noteId: string) => void;
  onOpenCloud: () => void;
}

const NOTE_COLORS: { id: NoteColor; label: string }[] = [
  { id: 'cream', label: 'Branco' },
  { id: 'orange', label: 'Laranja' },
  { id: 'yellow', label: 'Amarelo' },
  { id: 'green', label: 'Verde' },
  { id: 'blue', label: 'Azul' },
];

export function NotesView({
  notes,
  user,
  isCloud,
  onSaveNote,
  onDeleteNote,
  onOpenCloud,
}: NotesViewProps) {
  const [tab, setTab] = useState<'all' | NoteVisibility>('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<NoteItem | null>(null);

  // Enforce privacy in client too (Supabase RLS already enforces it in cloud mode)
  const visibleNotes = useMemo(() => {
    return notes.filter((n) => n.visibility === 'shared' || n.ownerId === user.id);
  }, [notes, user.id]);

  const counts = useMemo(() => {
    return {
      all: visibleNotes.length,
      private: visibleNotes.filter((n) => n.visibility === 'private').length,
      shared: visibleNotes.filter((n) => n.visibility === 'shared').length,
    };
  }, [visibleNotes]);

  const filteredNotes = useMemo(() => {
    const q = norm(search.trim());
    return visibleNotes
      .filter((n) => {
        if (tab !== 'all' && n.visibility !== tab) return false;
        if (!q) return true;
        return q
          .split(/\s+/)
          .every((t) => norm([n.title, n.content, n.ownerName].join(' ')).includes(t));
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [visibleNotes, tab, search]);

  function openNewNote(defaultVis: NoteVisibility) {
    const now = new Date().toISOString();
    setEditing({
      id: '',
      title: '',
      content: '',
      visibility: defaultVis,
      color: defaultVis === 'shared' ? 'orange' : 'cream',
      pinned: false,
      ownerId: user.id,
      ownerName: user.name || 'Você',
      createdAt: now,
      updatedAt: now,
    });
  }

  function handleSave() {
    if (!editing) return;
    if (!editing.title.trim() && !editing.content.trim()) return;
    const now = new Date().toISOString();
    onSaveNote({
      ...editing,
      id: editing.id || uid('note'),
      title: editing.title.trim() || 'Nota sem título',
      updatedAt: now,
    });
    setEditing(null);
  }

  const isOwnerOfEditing = editing ? !editing.id || editing.ownerId === user.id : true;

  return (
    <section aria-labelledby="notes-title">
      <div className="head">
        <div>
          <h1 id="notes-title">Bloco de notas</h1>
          <p>
            Escolha em cada nota se ela será <strong>Privada</strong> (só você vê) ou{' '}
            <strong>Compartilhada</strong> (toda a equipe comercial vê e pode colaborar).
          </p>
        </div>
        <div className="actions">
          <button className="outline" onClick={() => openNewNote('private')}>
            <Lock size={15} /> Nova privada
          </button>
          <button className="primary" onClick={() => openNewNote('shared')}>
            <Globe size={15} /> Nova compartilhada
          </button>
        </div>
      </div>

      <div className="notesToolbar">
        <div className="notesTabs" role="tablist" aria-label="Filtrar notas">
          <button
            role="tab"
            aria-selected={tab === 'all'}
            className={tab === 'all' ? 'active' : ''}
            onClick={() => setTab('all')}
          >
            Todas ({counts.all})
          </button>
          <button
            role="tab"
            aria-selected={tab === 'private'}
            className={tab === 'private' ? 'active' : ''}
            onClick={() => setTab('private')}
          >
            <Lock size={13} /> Privadas ({counts.private})
          </button>
          <button
            role="tab"
            aria-selected={tab === 'shared'}
            className={tab === 'shared' ? 'active' : ''}
            onClick={() => setTab('shared')}
          >
            <Globe size={13} /> Compartilhadas ({counts.shared})
          </button>
        </div>

        <label className="searchwrap">
          <Search size={16} className="muted" />
          <input
            type="search"
            placeholder="Buscar nas anotações..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar notas"
          />
        </label>
      </div>

      <div className="notesGrid">
        {filteredNotes.length === 0 ? (
          <div className="empty">
            <p style={{ marginBottom: 12 }}>Nenhuma nota encontrada neste filtro.</p>
            <button
              className="primary"
              onClick={() => openNewNote(tab === 'shared' ? 'shared' : 'private')}
            >
              <Plus size={15} /> Criar primeira nota
            </button>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <article
              key={note.id}
              className={`noteCard ${note.color}`}
              onClick={() => setEditing({ ...note })}
            >
              <div className="noteCardHead">
                <h3>{note.title || 'Sem título'}</h3>
                <div style={{ display: 'flex', gap: 5, alignItems: 'center', flex: 'none' }}>
                  {note.pinned && (
                    <span className="badge amber" title="Fixada">
                      <Pin size={11} />
                    </span>
                  )}
                  <span
                    className={`badge ${
                      note.visibility === 'shared' ? 'green' : 'neutral'
                    }`}
                  >
                    {note.visibility === 'shared' ? (
                      <>
                        <Globe size={11} /> Compartilhada
                      </>
                    ) : (
                      <>
                        <Lock size={11} /> Privada
                      </>
                    )}
                  </span>
                </div>
              </div>
              <div className="noteCardBody">{note.content || 'Clique para escrever...'}</div>
              <div className="noteCardFoot">
                <span>{note.ownerName || 'Guimaps'}</span>
                <span>{formatDateTime(note.updatedAt)}</span>
              </div>
            </article>
          ))
        )}
      </div>

      {!isCloud && (
        <div className="tip" style={{ marginTop: 18 }}>
          <strong>Modo local:</strong> as notas privadas são separadas pelo nome definido em{' '}
          <em>Definir vendedor</em> neste navegador. Para privacidade real por login e
          compartilhamento entre computadores da equipe,{' '}
          <button
            className="ghost small"
            style={{ padding: '0 4px', minHeight: 0, color: 'var(--orange)', display: 'inline' }}
            onClick={onOpenCloud}
          >
            conecte o Supabase gratuito
          </button>
          .
        </div>
      )}

      {editing && (
        <div
          className="modalBackdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditing(null);
          }}
        >
          <div className="modalCard">
            <div className="dialogHead">
              <div>
                <h2 id="note-modal-title">
                  {editing.id ? 'Editar anotação' : 'Nova anotação'}
                </h2>
                <p className="tiny muted" style={{ margin: '4px 0 0' }}>
                  Autor: {editing.ownerName || user.name || 'Você'}
                </p>
              </div>
              <button
                className="dialogClose"
                aria-label="Fechar"
                onClick={() => setEditing(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="field">
              <label>Visibilidade desta nota</label>
              <div className="visibilityToggle">
                <button
                  type="button"
                  disabled={!isOwnerOfEditing}
                  className={`visOption private ${
                    editing.visibility === 'private' ? 'active' : ''
                  }`}
                  onClick={() => setEditing({ ...editing, visibility: 'private' })}
                >
                  <Lock size={17} />
                  <div>
                    <strong>Privada</strong>
                    <small>Apenas você pode visualizar</small>
                  </div>
                </button>
                <button
                  type="button"
                  disabled={!isOwnerOfEditing}
                  className={`visOption shared ${
                    editing.visibility === 'shared' ? 'active' : ''
                  }`}
                  onClick={() => setEditing({ ...editing, visibility: 'shared' })}
                >
                  <Globe size={17} />
                  <div>
                    <strong>Compartilhada</strong>
                    <small>Visível para toda a equipe</small>
                  </div>
                </button>
              </div>
              {!isOwnerOfEditing && (
                <small>Apenas o autor pode alterar a visibilidade ou excluir esta nota.</small>
              )}
            </div>

            <div className="field">
              <label htmlFor="note-title">Título</label>
              <input
                id="note-title"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Ex.: Roteiro preferido para famílias, pauta da reunião..."
                autoFocus
              />
            </div>

            <div className="field">
              <label htmlFor="note-content">Conteúdo</label>
              <textarea
                id="note-content"
                style={{ minHeight: 220 }}
                value={editing.content}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                placeholder="Escreva suas anotações..."
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <span
                  className="tiny muted"
                  style={{ display: 'block', fontWeight: 650, marginBottom: 6 }}
                >
                  Cor da nota
                </span>
                <div className="colorSwatches">
                  {NOTE_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`swatch ${c.id} ${
                        editing.color === c.id ? 'selected' : ''
                      }`}
                      title={c.label}
                      aria-label={`Cor ${c.label}`}
                      onClick={() => setEditing({ ...editing, color: c.id })}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                className={editing.pinned ? 'primary small' : 'outline small'}
                onClick={() => setEditing({ ...editing, pinned: !editing.pinned })}
              >
                <Pin size={14} /> {editing.pinned ? 'Fixada no topo' : 'Fixar nota'}
              </button>
            </div>

            <div className="formactions" style={{ justifyContent: 'space-between' }}>
              <div>
                {editing.id && isOwnerOfEditing && (
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      if (window.confirm('Excluir esta nota permanentemente?')) {
                        onDeleteNote(editing.id);
                        setEditing(null);
                      }
                    }}
                  >
                    <Trash2 size={15} /> Excluir
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="outline"
                  onClick={() => setEditing(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="primary"
                  disabled={!editing.title.trim() && !editing.content.trim()}
                  onClick={handleSave}
                >
                  Salvar nota
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
