import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Plus,
  Search,
  Trash2,
  User,
  X,
  GripVertical,
  ArrowRightLeft,
} from 'lucide-react';
import type {
  CardPriority,
  KanbanCard,
  KanbanColumn,
  UserIdentity,
} from '../types';
import {
  formatShortDate,
  isDueToday,
  isOverdue,
  norm,
  uid,
} from '../lib/utils';

interface KanbanViewProps {
  columns: KanbanColumn[];
  cards: KanbanCard[];
  user: UserIdentity;
  isCloud: boolean;
  onAddColumn: (title: string, color: string) => void;
  onRenameColumn: (id: string, title: string) => void;
  onDeleteColumn: (id: string) => void;
  onCreateCard: (card: KanbanCard) => void;
  onUpdateCard: (card: KanbanCard) => void;
  onDeleteCard: (cardId: string) => void;
  onMoveCard: (cardId: string, targetColumnId: string) => void;
  onOpenCloud: () => void;
}

const PRIORITY_META: Record<CardPriority, { label: string; className: string }> = {
  baixa: { label: 'Baixa', className: 'badge neutral' },
  media: { label: 'Média', className: 'badge blue' },
  alta: { label: 'Alta', className: 'badge amber' },
  urgente: { label: 'Urgente', className: 'badge red' },
};

const COL_COLORS = ['#64748b', '#e65c00', '#b45309', '#176e53', '#1a567a', '#7e22ce'];

export function KanbanView({
  columns,
  cards,
  user,
  isCloud,
  onAddColumn,
  onRenameColumn,
  onDeleteColumn,
  onCreateCard,
  onUpdateCard,
  onDeleteCard,
  onMoveCard,
  onOpenCloud,
}: KanbanViewProps) {
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'todas' | CardPriority>('todas');
  const [labelFilter, setLabelFilter] = useState('todas');

  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [dragOverColId, setDragOverColId] = useState<string | null>(null);

  const [addingInCol, setAddingInCol] = useState<string | null>(null);
  const [quickTitle, setQuickTitle] = useState('');

  const [addingColumn, setAddingColumn] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');
  const [newColColor, setNewColColor] = useState(COL_COLORS[1]);

  const [editingColId, setEditingColId] = useState<string | null>(null);
  const [editingColTitle, setEditingColTitle] = useState('');

  const [selectedCard, setSelectedCard] = useState<KanbanCard | null>(null);
  const [newCheckItem, setNewCheckItem] = useState('');

  const sortedColumns = useMemo(
    () => [...columns].sort((a, b) => a.position - b.position),
    [columns]
  );

  const availableLabels = useMemo(() => {
    const set = new Set<string>();
    cards.forEach((c) => {
      if (c.label.trim()) set.add(c.label.trim());
    });
    return [...set].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [cards]);

  const filteredCards = useMemo(() => {
    const q = norm(search.trim());
    return cards.filter((c) => {
      if (priorityFilter !== 'todas' && c.priority !== priorityFilter) return false;
      if (labelFilter !== 'todas' && c.label.trim() !== labelFilter) return false;
      if (!q) return true;
      const hay = norm(
        [c.title, c.description, c.label, c.assignee, c.createdByName].join(' ')
      );
      return q.split(/\s+/).every((t) => hay.includes(t));
    });
  }, [cards, search, priorityFilter, labelFilter]);

  const stats = useMemo(() => {
    const doneCol = sortedColumns.find((c) => norm(c.title).includes('conclu')) || sortedColumns[sortedColumns.length - 1];
    const doingCol = sortedColumns.find((c) => norm(c.title).includes('andamento'));
    const overdue = cards.filter(
      (c) => c.dueDate && isOverdue(c.dueDate) && c.columnId !== doneCol?.id
    ).length;
    return {
      total: cards.length,
      doing: doingCol ? cards.filter((c) => c.columnId === doingCol.id).length : 0,
      overdue,
      done: doneCol ? cards.filter((c) => c.columnId === doneCol.id).length : 0,
    };
  }, [cards, sortedColumns]);

  function handleQuickCreate(columnId: string) {
    const title = quickTitle.trim();
    if (!title) return;
    const now = new Date().toISOString();
    const colCards = cards.filter((c) => c.columnId === columnId);
    onCreateCard({
      id: uid('card'),
      columnId,
      title,
      description: '',
      priority: 'media',
      label: '',
      assignee: user.name !== 'Você' ? user.name : '',
      dueDate: '',
      position: colCards.length,
      checklist: [],
      createdBy: user.id,
      createdByName: user.name || 'Guimaps',
      createdAt: now,
      updatedAt: now,
    });
    setQuickTitle('');
    setAddingInCol(null);
  }

  function handleCreateColumn() {
    const title = newColTitle.trim();
    if (!title) return;
    onAddColumn(title, newColColor);
    setNewColTitle('');
    setAddingColumn(false);
  }

  function openNewCardModal() {
    if (!sortedColumns.length) return;
    const now = new Date().toISOString();
    setSelectedCard({
      id: '',
      columnId: sortedColumns[0].id,
      title: '',
      description: '',
      priority: 'media',
      label: '',
      assignee: user.name !== 'Você' ? user.name : '',
      dueDate: '',
      position: cards.filter((c) => c.columnId === sortedColumns[0].id).length,
      checklist: [],
      createdBy: user.id,
      createdByName: user.name || 'Guimaps',
      createdAt: now,
      updatedAt: now,
    });
    setNewCheckItem('');
  }

  function saveSelectedCard() {
    if (!selectedCard || !selectedCard.title.trim()) return;
    const clean: KanbanCard = {
      ...selectedCard,
      title: selectedCard.title.trim(),
      label: selectedCard.label.trim(),
      assignee: selectedCard.assignee.trim(),
      updatedAt: new Date().toISOString(),
    };
    if (!clean.id) {
      clean.id = uid('card');
      onCreateCard(clean);
    } else {
      onUpdateCard(clean);
    }
    setSelectedCard(null);
  }

  function addCheckItem() {
    if (!selectedCard || !newCheckItem.trim()) return;
    setSelectedCard({
      ...selectedCard,
      checklist: [
        ...selectedCard.checklist,
        { id: uid('chk'), text: newCheckItem.trim(), done: false },
      ],
    });
    setNewCheckItem('');
  }

  return (
    <section aria-labelledby="board-title">
      <div className="head">
        <div>
          <h1 id="board-title">Atividades comerciais</h1>
          <p>
            Organize leads, follow-ups, confirmações e tarefas da equipe em formato Kanban.
            Arraste os cartões entre colunas ou clique em um cartão para editar detalhes e checklist.
          </p>
        </div>
        <div className="actions">
          <button className="outline" onClick={onOpenCloud}>
            {isCloud ? 'Nuvem ativa' : 'Sincronizar equipe'}
          </button>
          <button className="primary" onClick={openNewCardModal}>
            <Plus size={16} /> Nova atividade
          </button>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <span>Total de atividades</span>
          <strong>{stats.total}</strong>
          <small>{sortedColumns.length} colunas no quadro</small>
        </div>
        <div className="stat">
          <span>Em andamento</span>
          <strong>{stats.doing}</strong>
          <small>Foco atual do time</small>
        </div>
        <div className="stat">
          <span>Com prazo vencido</span>
          <strong style={{ color: stats.overdue > 0 ? 'var(--red)' : undefined }}>
            {stats.overdue}
          </strong>
          <small>{stats.overdue > 0 ? 'Atenção imediata' : 'Tudo em dia'}</small>
        </div>
        <div className="stat">
          <span>Concluídas</span>
          <strong style={{ color: 'var(--green)' }}>{stats.done}</strong>
          <small>Finalizadas no quadro</small>
        </div>
      </div>

      <div className="kanbanToolbar">
        <label className="searchwrap">
          <Search size={16} className="muted" />
          <input
            type="search"
            placeholder="Buscar atividade, etiqueta ou responsável..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar atividades"
          />
        </label>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as 'todas' | CardPriority)}
          aria-label="Filtrar por prioridade"
        >
          <option value="todas">Todas as prioridades</option>
          <option value="urgente">Urgente</option>
          <option value="alta">Alta</option>
          <option value="media">Média</option>
          <option value="baixa">Baixa</option>
        </select>
        {availableLabels.length > 0 && (
          <select
            value={labelFilter}
            onChange={(e) => setLabelFilter(e.target.value)}
            aria-label="Filtrar por etiqueta"
          >
            <option value="todas">Todas as etiquetas</option>
            {availableLabels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        )}
        {(search || priorityFilter !== 'todas' || labelFilter !== 'todas') && (
          <button
            className="outline small"
            onClick={() => {
              setSearch('');
              setPriorityFilter('todas');
              setLabelFilter('todas');
            }}
          >
            Limpar filtros
          </button>
        )}
      </div>

      <div className="kanbanBoard">
        {sortedColumns.map((col) => {
          const colCards = filteredCards
            .filter((c) => c.columnId === col.id)
            .sort((a, b) => a.position - b.position);
          const isEditingThis = editingColId === col.id;
          return (
            <div
              key={col.id}
              className={`kanbanColumn ${dragOverColId === col.id ? 'dragOver' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverColId !== col.id) setDragOverColId(col.id);
              }}
              onDragLeave={() => {
                if (dragOverColId === col.id) setDragOverColId(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverColId(null);
                const id = e.dataTransfer.getData('text/plain') || draggedCardId;
                if (id) onMoveCard(id, col.id);
                setDraggedCardId(null);
              }}
            >
              <div className="kanbanColHead">
                <span className="colDot" style={{ background: col.color }} />
                {isEditingThis ? (
                  <input
                    autoFocus
                    value={editingColTitle}
                    onChange={(e) => setEditingColTitle(e.target.value)}
                    onBlur={() => {
                      if (editingColTitle.trim()) onRenameColumn(col.id, editingColTitle.trim());
                      setEditingColId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (editingColTitle.trim()) onRenameColumn(col.id, editingColTitle.trim());
                        setEditingColId(null);
                      } else if (e.key === 'Escape') {
                        setEditingColId(null);
                      }
                    }}
                  />
                ) : (
                  <h3
                    title="Clique duas vezes para renomear"
                    onDoubleClick={() => {
                      setEditingColId(col.id);
                      setEditingColTitle(col.title);
                    }}
                  >
                    {col.title}
                  </h3>
                )}
                <span className="colCount">{colCards.length}</span>
                {sortedColumns.length > 1 && (
                  <button
                    className="ghost small"
                    style={{ minHeight: 28, padding: '2px 5px' }}
                    title="Excluir coluna"
                    aria-label={`Excluir coluna ${col.title}`}
                    onClick={() => {
                      const hasCards = cards.some((c) => c.columnId === col.id);
                      if (
                        hasCards &&
                        !window.confirm(
                          `Excluir a coluna "${col.title}" e todos os cartões nela?`
                        )
                      ) {
                        return;
                      }
                      onDeleteColumn(col.id);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="kanbanCards">
                {colCards.map((card) => {
                  const doneItems = card.checklist.filter((i) => i.done).length;
                  const totalItems = card.checklist.length;
                  const overdue = card.dueDate && isOverdue(card.dueDate);
                  const today = card.dueDate && isDueToday(card.dueDate);
                  const pMeta = PRIORITY_META[card.priority] || PRIORITY_META.media;
                  return (
                    <article
                      key={card.id}
                      draggable
                      className={`kanbanCard ${draggedCardId === card.id ? 'dragging' : ''}`}
                      onDragStart={(e) => {
                        setDraggedCardId(card.id);
                        e.dataTransfer.setData('text/plain', card.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragEnd={() => {
                        setDraggedCardId(null);
                        setDragOverColId(null);
                      }}
                      onClick={() => {
                        setSelectedCard({
                          ...card,
                          checklist: card.checklist.map((i) => ({ ...i })),
                        });
                        setNewCheckItem('');
                      }}
                    >
                      <div className="kanbanCardTop">
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                          <span className={pMeta.className}>{pMeta.label}</span>
                          {card.label && <span className="badge orange">{card.label}</span>}
                        </div>
                        <GripVertical size={14} className="muted" aria-hidden="true" />
                      </div>
                      <p className="kanbanCardTitle">{card.title}</p>
                      {card.description && <p className="kanbanCardDesc">{card.description}</p>}
                      <div className="kanbanCardMeta">
                        {card.dueDate && (
                          <span
                            className={`metaChip ${
                              overdue ? 'overdue' : today ? 'today' : ''
                            }`}
                          >
                            <Calendar size={11} /> {formatShortDate(card.dueDate)}
                          </span>
                        )}
                        {totalItems > 0 && (
                          <span
                            className={`metaChip ${doneItems === totalItems ? 'done' : ''}`}
                          >
                            <CheckSquare size={11} /> {doneItems}/{totalItems}
                          </span>
                        )}
                        {card.assignee && (
                          <span className="metaChip">
                            <User size={11} /> {card.assignee}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {addingInCol === col.id ? (
                <div className="kanbanAddCard">
                  <textarea
                    autoFocus
                    placeholder="Título da atividade..."
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleQuickCreate(col.id);
                      } else if (e.key === 'Escape') {
                        setAddingInCol(null);
                        setQuickTitle('');
                      }
                    }}
                  />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="primary small" onClick={() => handleQuickCreate(col.id)}>
                      Adicionar
                    </button>
                    <button
                      className="outline small"
                      onClick={() => {
                        setAddingInCol(null);
                        setQuickTitle('');
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="kanbanAddTrigger"
                  onClick={() => {
                    setAddingInCol(col.id);
                    setQuickTitle('');
                  }}
                >
                  <Plus size={15} /> Adicionar cartão
                </button>
              )}
            </div>
          );
        })}

        <div className="kanbanAddColumn">
          {addingColumn ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                autoFocus
                type="text"
                placeholder="Nome da coluna (ex.: Pós-venda)"
                value={newColTitle}
                onChange={(e) => setNewColTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateColumn();
                  if (e.key === 'Escape') setAddingColumn(false);
                }}
                style={{
                  border: '1px solid #d9c6b8',
                  borderRadius: 8,
                  padding: '8px 10px',
                  width: '100%',
                }}
              />
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {COL_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Cor ${hex}`}
                    onClick={() => setNewColColor(hex)}
                    style={{
                      width: 24,
                      height: 24,
                      minHeight: 0,
                      padding: 0,
                      borderRadius: '50%',
                      background: hex,
                      border: newColColor === hex ? '3px solid #2d1e15' : '2px solid #fff',
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="primary small" onClick={handleCreateColumn}>
                  Criar coluna
                </button>
                <button className="outline small" onClick={() => setAddingColumn(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              className="kanbanAddTrigger"
              onClick={() => setAddingColumn(true)}
            >
              <Plus size={15} /> Nova coluna
            </button>
          )}
        </div>
      </div>

      {!isCloud && (
        <p className="tiny muted">
          Os dados do quadro estão salvos neste navegador. Clique em{' '}
          <button
            className="ghost small"
            style={{ padding: '0 4px', minHeight: 0, color: 'var(--orange)', display: 'inline' }}
            onClick={onOpenCloud}
          >
            Sincronizar equipe
          </button>{' '}
          para conectar ao Supabase gratuito e compartilhar o quadro em tempo real com outros computadores.
        </p>
      )}

      {selectedCard && (
        <div
          className="modalBackdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="card-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCard(null);
          }}
        >
          <div className="modalCard">
            <div className="dialogHead">
              <div>
                <h2 id="card-modal-title">
                  {selectedCard.id ? 'Editar atividade' : 'Nova atividade'}
                </h2>
                <p className="tiny muted" style={{ margin: '4px 0 0' }}>
                  Criado por {selectedCard.createdByName || user.name || 'Guimaps'}
                </p>
              </div>
              <button
                className="dialogClose"
                aria-label="Fechar"
                onClick={() => setSelectedCard(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="field">
              <label htmlFor="card-title">Título *</label>
              <input
                id="card-title"
                value={selectedCard.title}
                onChange={(e) =>
                  setSelectedCard({ ...selectedCard, title: e.target.value })
                }
                placeholder="Ex.: Enviar proposta Combo 3 dias para Família Silva"
                autoFocus
              />
            </div>

            <div className="formgrid">
              <div className="field">
                <label htmlFor="card-col">
                  <ArrowRightLeft size={12} style={{ verticalAlign: -1 }} /> Coluna
                </label>
                <select
                  id="card-col"
                  value={selectedCard.columnId}
                  onChange={(e) =>
                    setSelectedCard({ ...selectedCard, columnId: e.target.value })
                  }
                >
                  {sortedColumns.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="card-priority">Prioridade</label>
                <select
                  id="card-priority"
                  value={selectedCard.priority}
                  onChange={(e) =>
                    setSelectedCard({
                      ...selectedCard,
                      priority: e.target.value as CardPriority,
                    })
                  }
                >
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="card-label">Etiqueta</label>
                <input
                  id="card-label"
                  value={selectedCard.label}
                  onChange={(e) =>
                    setSelectedCard({ ...selectedCard, label: e.target.value })
                  }
                  placeholder="Ex.: Follow-up, Combo, Lead"
                />
              </div>
              <div className="field">
                <label htmlFor="card-assignee">Responsável</label>
                <input
                  id="card-assignee"
                  value={selectedCard.assignee}
                  onChange={(e) =>
                    setSelectedCard({ ...selectedCard, assignee: e.target.value })
                  }
                  placeholder="Nome do vendedor"
                />
              </div>
              <div className="field">
                <label htmlFor="card-due">Prazo</label>
                <input
                  id="card-due"
                  type="date"
                  value={selectedCard.dueDate}
                  onChange={(e) =>
                    setSelectedCard({ ...selectedCard, dueDate: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="card-desc">Descrição</label>
              <textarea
                id="card-desc"
                value={selectedCard.description}
                onChange={(e) =>
                  setSelectedCard({ ...selectedCard, description: e.target.value })
                }
                placeholder="Detalhes do cliente, datas da viagem, observações..."
              />
            </div>

            <div className="field">
              <label>Checklist interno ({selectedCard.checklist.length})</label>
              {selectedCard.checklist.length > 0 && (
                <div className="cardChecklist">
                  {selectedCard.checklist.map((item) => (
                    <div key={item.id} className="cardCheckRow">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() =>
                          setSelectedCard({
                            ...selectedCard,
                            checklist: selectedCard.checklist.map((i) =>
                              i.id === item.id ? { ...i, done: !i.done } : i
                            ),
                          })
                        }
                      />
                      <span className={item.done ? 'done' : ''}>{item.text}</span>
                      <button
                        type="button"
                        className="ghost small"
                        style={{ minHeight: 28, padding: '2px 6px' }}
                        aria-label="Remover item"
                        onClick={() =>
                          setSelectedCard({
                            ...selectedCard,
                            checklist: selectedCard.checklist.filter(
                              (i) => i.id !== item.id
                            ),
                          })
                        }
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  value={newCheckItem}
                  onChange={(e) => setNewCheckItem(e.target.value)}
                  placeholder="Adicionar subtarefa..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCheckItem();
                    }
                  }}
                />
                <button type="button" className="outline" onClick={addCheckItem}>
                  Adicionar
                </button>
              </div>
            </div>

            <div className="formactions" style={{ justifyContent: 'space-between' }}>
              <div>
                {selectedCard.id && (
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      if (window.confirm('Excluir esta atividade permanentemente?')) {
                        onDeleteCard(selectedCard.id);
                        setSelectedCard(null);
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
                  onClick={() => setSelectedCard(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="primary"
                  disabled={!selectedCard.title.trim()}
                  onClick={saveSelectedCard}
                >
                  Salvar atividade
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
