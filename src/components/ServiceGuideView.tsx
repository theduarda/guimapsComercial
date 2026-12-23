import { useMemo, useState } from 'react';
import {
  Copy,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import type { GuideCardItem, GuideStageId } from '../types';
import { GUIDE_STAGES } from '../lib/guideCardsStore';
import { exportCsv, norm, uid } from '../lib/utils';

interface ServiceGuideViewProps {
  cards: GuideCardItem[];
  favorites: string[];
  onToggleFav: (id: string) => void;
  onSaveCard: (card: GuideCardItem) => void;
  onDeleteCard: (id: string) => void;
  onResetDefaults: () => void;
  onCopyCard: (card: GuideCardItem) => void;
  onPersonalizeCard: (card: GuideCardItem) => void;
  onCopyLink: (url: string) => void;
}

function visibleText(card: GuideCardItem): string {
  return card.url ? card.text.replace('\n\n' + card.url, '') : card.text;
}

export function ServiceGuideView({
  cards,
  favorites,
  onToggleFav,
  onSaveCard,
  onDeleteCard,
  onResetDefaults,
  onCopyCard,
  onPersonalizeCard,
  onCopyLink,
}: ServiceGuideViewProps) {
  const [selectedStage, setSelectedStage] = useState<'all' | GuideStageId>('all');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<GuideCardItem | null>(null);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    cards.forEach((c) => {
      if (c.category?.trim()) set.add(c.category.trim());
    });
    return [...set].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [cards]);

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = { all: cards.length };
    GUIDE_STAGES.forEach((s) => {
      counts[s.id] = cards.filter((c) => c.stage === s.id).length;
    });
    return counts;
  }, [cards]);

  const filteredCards = useMemo(() => {
    const q = norm(search.trim());
    return cards.filter((c) => {
      if (selectedStage !== 'all' && c.stage !== selectedStage) return false;
      if (selectedCategory !== 'Todas' && (c.category || '').trim() !== selectedCategory) {
        return false;
      }
      if (favoriteOnly && !favorites.includes(c.id)) return false;
      if (!q) return true;
      const stageMeta = GUIDE_STAGES.find((s) => s.id === c.stage);
      const hay = norm(
        [
          c.id,
          c.title,
          c.shortcut,
          c.text,
          c.price,
          c.category,
          c.note,
          stageMeta?.title,
        ].join(' ')
      );
      return q.split(/\s+/).every((t) => hay.includes(t));
    });
  }, [cards, selectedStage, selectedCategory, favoriteOnly, favorites, search]);

  const stagesToRender = useMemo(() => {
    if (selectedStage === 'all') return GUIDE_STAGES;
    return GUIDE_STAGES.filter((s) => s.id === selectedStage);
  }, [selectedStage]);

  const activeFilters =
    Boolean(search) ||
    selectedStage !== 'all' ||
    selectedCategory !== 'Todas' ||
    favoriteOnly;

  function openNewCard(stage: GuideStageId = 'acolher') {
    setEditing({
      id: '',
      stage,
      shortcut: '',
      title: '',
      text: '',
      category: '',
      price: '',
      url: '',
      note: '',
    });
  }

  function handleSave() {
    if (!editing) return;
    const title = editing.title.trim();
    const text = editing.text.trim();
    if (!title || !text) return;
    let shortcut = editing.shortcut.trim();
    if (shortcut && !shortcut.startsWith('/')) shortcut = '/' + shortcut;
    onSaveCard({
      id: editing.id || uid('guide'),
      stage: editing.stage,
      shortcut,
      title,
      text,
      category: editing.category?.trim() || undefined,
      priority: editing.priority,
      price: editing.price?.trim() || undefined,
      url: editing.url?.trim() || undefined,
      note: editing.note?.trim() || undefined,
    });
    setEditing(null);
  }

  function handleExportCsv() {
    exportCsv('Guimaps_Guia_de_Atendimento.csv', [
      [
        'ID',
        'Etapa',
        'Prioridade',
        'Categoria',
        'Atalho',
        'Título',
        'Mensagem',
        'URL',
        'Preço de referência',
        'Notas internas',
      ],
      ...cards.map((c) => {
        const stage = GUIDE_STAGES.find((s) => s.id === c.stage);
        return [
          c.id,
          stage ? `${stage.number}. ${stage.title}` : c.stage,
          c.priority ?? '',
          c.category || '',
          c.shortcut,
          c.title,
          visibleText(c),
          c.url || '',
          c.price || '',
          c.note || '',
        ];
      }),
    ]);
  }

  const favCountInCards = cards.filter((c) => favorites.includes(c.id)).length;

  return (
    <section aria-labelledby="guide-title">
      <div className="head">
        <div>
          <h1 id="guide-title">Guia de atendimento</h1>
          <p>
            Todas as respostas rápidas e etapas do fluxo de vendas em um só lugar. Copie,
            favorite, personalize, edite, adicione ou exclua cards conforme o dia a dia da
            equipe.
          </p>
        </div>
        <div className="actions">
          <button type="button" className="outline" onClick={handleExportCsv}>
            <Download size={15} /> Exportar CSV
          </button>
          <button
            type="button"
            className="outline"
            onClick={() => {
              if (
                window.confirm(
                  'Restaurar as 52 respostas originais do guia de atendimento? Suas personalizações nesta aba serão substituídas.'
                )
              ) {
                onResetDefaults();
              }
            }}
          >
            <RotateCcw size={15} /> Restaurar padrão
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => openNewCard(selectedStage === 'all' ? 'acolher' : selectedStage)}
          >
            <Plus size={16} /> Novo card
          </button>
        </div>
      </div>

      {/* Os 6 passos interativos */}
      <div className="steps">
        {GUIDE_STAGES.map((stage) => {
          const isActive = selectedStage === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              className={`step stepFilterCard ${isActive ? 'active' : ''}`}
              onClick={() => setSelectedStage(isActive ? 'all' : stage.id)}
              aria-pressed={isActive}
            >
              <div className="stepFilterHead">
                <span className="stepnum">{stage.number}</span>
                <span className={`badge ${isActive ? 'orange' : 'neutral'}`}>
                  {stageCounts[stage.id] || 0}{' '}
                  {stageCounts[stage.id] === 1 ? 'card' : 'cards'}
                </span>
              </div>
              <h3>{stage.title}</h3>
              <p>{stage.description}</p>
            </button>
          );
        })}
      </div>

      {/* Busca, categoria e favoritos */}
      <div className="kanbanToolbar" style={{ marginTop: 18, marginBottom: 10 }}>
        <label className="searchwrap">
          <Search size={16} className="muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar passeio, pergunta, atalho (/oi) ou palavra-chave..."
            aria-label="Buscar cards do guia de atendimento"
          />
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filtrar por categoria"
        >
          <option value="Todas">Todas as categorias</option>
          {availableCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={favoriteOnly ? 'primary' : 'outline'}
          aria-pressed={favoriteOnly}
          onClick={() => setFavoriteOnly((v) => !v)}
        >
          {favoriteOnly ? '★ Favoritos' : '☆ Favoritos'} ({favCountInCards})
        </button>
        {activeFilters && (
          <button
            type="button"
            className="outline"
            onClick={() => {
              setSearch('');
              setSelectedStage('all');
              setSelectedCategory('Todas');
              setFavoriteOnly(false);
            }}
          >
            Limpar
          </button>
        )}
      </div>

      <div className="filters" role="tablist" aria-label="Filtrar por etapa">
        <button
          role="tab"
          aria-selected={selectedStage === 'all'}
          className={`chip ${selectedStage === 'all' ? 'selected' : ''}`}
          onClick={() => setSelectedStage('all')}
        >
          Todas as etapas ({stageCounts.all})
        </button>
        {GUIDE_STAGES.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={selectedStage === s.id}
            className={`chip ${selectedStage === s.id ? 'selected' : ''}`}
            onClick={() => setSelectedStage(s.id)}
          >
            {s.number}. {s.title} ({stageCounts[s.id] || 0})
          </button>
        ))}
      </div>

      <div className="resultline">
        <span>
          {filteredCards.length} de {cards.length} cards
        </span>
        <span>Notas internas nunca são incluídas na cópia.</span>
      </div>

      {/* Seções editáveis por etapa */}
      {stagesToRender.map((stage) => {
        const items = filteredCards.filter((c) => c.stage === stage.id);
        if (activeFilters && items.length === 0) return null;

        return (
          <div className="panel" key={stage.id}>
            <div className="panelTitle">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="stepnumInline">{stage.number}</span>
                <div>
                  <h2 style={{ margin: 0 }}>
                    {stage.title}{' '}
                    <span className="badge neutral" style={{ verticalAlign: 'middle', marginLeft: 4 }}>
                      {items.length}
                    </span>
                  </h2>
                  <p className="tiny muted" style={{ margin: '2px 0 0' }}>
                    {stage.description}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="outline small"
                onClick={() => openNewCard(stage.id)}
              >
                <Plus size={14} /> Adicionar em {stage.title}
              </button>
            </div>

            {items.length === 0 ? (
              <div className="empty" style={{ padding: '20px 16px' }}>
                Nenhum card nesta etapa ainda. Clique em{' '}
                <strong>Adicionar em {stage.title}</strong> para criar um.
              </div>
            ) : (
              <div className="cards guideCardsGrid">
                {items.map((card) => {
                  const isFav = favorites.includes(card.id);
                  const isTopPriority = (card.priority ?? 99) <= 5;
                  return (
                    <article
                      key={card.id}
                      className={`reply guideCard ${isTopPriority ? 'priority' : ''}`}
                    >
                      <div className="replyhead">
                        <div style={{ minWidth: 0 }}>
                          <div className="replymeta">
                            {isTopPriority && (
                              <span className="badge orange">
                                Prioridade {card.priority}
                              </span>
                            )}
                            {card.shortcut && (
                              <span className="shortcut">{card.shortcut}</span>
                            )}
                          </div>
                          <h3>{card.title}</h3>
                          {card.category && (
                            <span className="tiny muted">{card.category}</span>
                          )}
                        </div>
                        <div className="guideIconActions">
                          <button
                            type="button"
                            className={`iconBtn ${isFav ? 'fav' : ''}`}
                            aria-pressed={isFav}
                            aria-label={
                              isFav
                                ? `Remover ${card.title} dos favoritos`
                                : `Adicionar ${card.title} aos favoritos`
                            }
                            onClick={() => onToggleFav(card.id)}
                            style={{ fontSize: 16 }}
                          >
                            {isFav ? '★' : '☆'}
                          </button>
                          <button
                            type="button"
                            className="ghost small"
                            title="Editar card"
                            aria-label={`Editar ${card.title}`}
                            onClick={() => setEditing({ ...card })}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="ghost small"
                            style={{ color: 'var(--red)' }}
                            title="Excluir card"
                            aria-label={`Excluir ${card.title}`}
                            onClick={() => {
                              if (window.confirm(`Excluir o card "${card.title}"?`)) {
                                onDeleteCard(card.id);
                              }
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      {card.price && (
                        <div className="price">
                          <span>Preço de referência · 19/12/26</span>
                          {card.price}
                        </div>
                      )}

                      <div className="message">{visibleText(card)}</div>

                      <div className="replyfooter">
                        <button
                          type="button"
                          className="primary small"
                          onClick={() => onCopyCard(card)}
                        >
                          <Copy size={14} /> Copiar
                        </button>
                        <button
                          type="button"
                          className="small"
                          onClick={() => onPersonalizeCard(card)}
                        >
                          <SlidersHorizontal size={14} /> Personalizar
                        </button>
                        {card.url && (
                          <>
                            <a
                              className="linkBtn small"
                              href={card.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Passeio ↗
                            </a>
                            <button
                              type="button"
                              className="small"
                              onClick={() => onCopyLink(card.url!)}
                            >
                              Copiar link
                            </button>
                          </>
                        )}
                      </div>

                      {card.note && (
                        <details className="notes">
                          <summary>Informações internas e restrições</summary>
                          <p>{card.note}</p>
                        </details>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {filteredCards.length === 0 && activeFilters && (
        <div className="empty">
          Nenhum card encontrado com os filtros atuais. Limpe a busca ou altere a etapa.
        </div>
      )}

      <div className="panel">
        <h2>Exemplo prático</h2>
        <p>
          <strong>Cliente:</strong> Quanto custa o passeio nas piscinas naturais?
        </p>
        <p>
          <strong>Vendedor:</strong> O Seixas é maravilhoso! O catamarã tem toboágua,
          caiaque e boias. O valor depende da data. Quais dias vocês estarão aqui em João
          Pessoa?
        </p>
        <p>
          <strong>Cliente:</strong> Vamos passar cinco dias.
        </p>
        <p>
          <strong>Vendedor:</strong> Que ótimo! Além das piscinas, dá para conhecer as
          praias de Coqueirinho, Tambaba, Praia Bela e Areia Vermelha. Posso montar uma
          sugestão de combo para vocês?
        </p>
        <div className="tip">
          Se o cliente preferir apenas as piscinas, respeite a escolha e finalize o passeio
          avulso. Follow-up no prazo combinado (ou após 24h, depois 48–72h e encerre
          respeitosamente).
        </div>
      </div>

      {/* Modal de criação / edição do card */}
      {editing && (
        <div
          className="modalBackdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-card-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditing(null);
          }}
        >
          <div className="modalCard">
            <div className="dialogHead">
              <div>
                <h2 id="guide-card-modal-title">
                  {editing.id ? 'Editar card do guia' : 'Novo card no guia'}
                </h2>
                <p className="tiny muted" style={{ margin: '4px 0 0' }}>
                  Use campos entre colchetes como <code>[NOME]</code> ou{' '}
                  <code>[CLIENTE]</code> para preencher rápido ao clicar em Personalizar.
                </p>
              </div>
              <button
                type="button"
                className="dialogClose"
                aria-label="Fechar"
                onClick={() => setEditing(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="formgrid">
              <div className="field">
                <label htmlFor="gc-stage">Etapa do atendimento *</label>
                <select
                  id="gc-stage"
                  value={editing.stage}
                  onChange={(e) =>
                    setEditing({ ...editing, stage: e.target.value as GuideStageId })
                  }
                >
                  {GUIDE_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.number}. {s.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="gc-shortcut">Atalho (opcional)</label>
                <input
                  id="gc-shortcut"
                  value={editing.shortcut}
                  onChange={(e) => setEditing({ ...editing, shortcut: e.target.value })}
                  placeholder="Ex.: /apresentacao"
                />
              </div>
              <div className="field">
                <label htmlFor="gc-category">Categoria (opcional)</label>
                <input
                  id="gc-category"
                  value={editing.category || ''}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  placeholder="Ex.: Apresentação, Combos, Mergulho"
                />
              </div>
              <div className="field">
                <label htmlFor="gc-price">Preço de referência (opcional)</label>
                <input
                  id="gc-price"
                  value={editing.price || ''}
                  onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                  placeholder="Ex.: R$ 120 por pessoa"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="gc-title">Título do card *</label>
              <input
                id="gc-title"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Ex.: Apresentação inicial"
                autoFocus
              />
            </div>

            <div className="field">
              <label htmlFor="gc-text">Mensagem *</label>
              <textarea
                id="gc-text"
                style={{ minHeight: 160 }}
                value={editing.text}
                onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                placeholder="Olá! Seja bem-vindo(a) à Guimaps! Me chamo [NOME]..."
              />
            </div>

            <div className="field">
              <label htmlFor="gc-url">Link oficial (opcional)</label>
              <input
                id="gc-url"
                value={editing.url || ''}
                onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                placeholder="https://www.guimaps.com.br/..."
              />
            </div>

            <div className="field">
              <label htmlFor="gc-note">Observação interna (opcional — não vai na cópia)</label>
              <textarea
                id="gc-note"
                style={{ minHeight: 70 }}
                value={editing.note || ''}
                onChange={(e) => setEditing({ ...editing, note: e.target.value })}
                placeholder="Ex.: enviar logo após o primeiro oi..."
              />
            </div>

            <div className="formactions" style={{ justifyContent: 'space-between' }}>
              <div>
                {editing.id && (
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      if (window.confirm(`Excluir o card "${editing.title}"?`)) {
                        onDeleteCard(editing.id);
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
                  disabled={!editing.title.trim() || !editing.text.trim()}
                  onClick={handleSave}
                >
                  Salvar card
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
