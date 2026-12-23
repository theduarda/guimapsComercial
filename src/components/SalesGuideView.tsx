import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  FileText,
  Info,
  LayoutGrid,
  List,
  Mic,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CLOSING_CHECKLIST,
  DIVING_PACKAGES,
  DIVING_TIERS,
  GUIDE_CATEGORIES,
  GUIDE_TOURS,
  type DivingPackageItem,
  type GuideCategoryId,
  type GuideTourItem,
} from '../data/salesGuideData';
import type { AudioItem, ManualData, ReplyItem } from '../types';
import { norm } from '../lib/utils';

interface SalesGuideViewProps {
  data: ManualData;
  onCopyLink: (url: string) => void;
  onCopyText: (text: string) => Promise<boolean>;
  onPersonalize: (title: string, text: string, shortcut?: string) => void;
}

interface ActiveScript {
  name: string;
  priceSummary: string;
  priceDetail?: string;
  departure?: string;
  profile?: string;
  mandatoryNote?: string;
  noteSeverity?: 'warn' | 'info';
  url?: string;
  shortcut?: string;
  messageText?: string;
  audioText?: string;
  internalNote?: string;
}

function visibleProductText(r: ReplyItem): string {
  return r.url ? r.text.replace('\n\n' + r.url, '') : r.text;
}

export function SalesGuideView({
  data,
  onCopyLink,
  onCopyText,
  onPersonalize,
}: SalesGuideViewProps) {
  const [selectedCat, setSelectedCat] = useState<'all' | GuideCategoryId>('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [activeScript, setActiveScript] = useState<ActiveScript | null>(null);
  const [scriptTab, setScriptTab] = useState<'message' | 'audio'>('message');

  const productById = useMemo(() => {
    const map: Record<string, ReplyItem> = {};
    data.products.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [data.products]);

  const audioByName = useMemo(() => {
    const map: Record<string, AudioItem> = {};
    data.audios.forEach((a) => {
      map[a.name] = a;
    });
    return map;
  }, [data.audios]);

  const checkedCount = CLOSING_CHECKLIST.filter((i) => checked[i.id]).length;
  const allChecked = checkedCount === CLOSING_CHECKLIST.length;

  const filteredTours = useMemo(() => {
    const q = norm(search.trim());
    return GUIDE_TOURS.filter((tour) => {
      if (selectedCat !== 'all' && tour.category !== selectedCat) return false;
      if (!q) return true;
      const prod = tour.productId ? productById[tour.productId] : undefined;
      const hay = norm(
        [
          tour.name,
          tour.priceDuration,
          tour.departure,
          tour.profile,
          tour.mandatoryNote,
          tour.detailedScript,
          prod?.price,
          prod?.text,
        ].join(' ')
      );
      return q.split(/\s+/).every((t) => hay.includes(t));
    });
  }, [selectedCat, search, productById]);

  const filteredPackages = useMemo(() => {
    const q = norm(search.trim());
    if (selectedCat !== 'all' && selectedCat !== 'mergulho') return [];
    if (!q) return DIVING_PACKAGES;
    return DIVING_PACKAGES.filter((p) => {
      const prod = p.productId ? productById[p.productId] : undefined;
      const tierMeta = DIVING_TIERS.find((t) => t.id === p.tier);
      const hay = norm(
        [
          p.name,
          p.price,
          p.duration,
          p.departure,
          p.highlights,
          p.mandatoryNote,
          p.detailedScript,
          tierMeta?.title,
          tierMeta?.profile,
          prod?.text,
        ].join(' ')
      );
      return q.split(/\s+/).every((t) => hay.includes(t));
    });
  }, [selectedCat, search, productById]);

  const categoriesToShow = useMemo(() => {
    if (selectedCat === 'all') return GUIDE_CATEGORIES;
    return GUIDE_CATEGORIES.filter((c) => c.id === selectedCat);
  }, [selectedCat]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {
      all: GUIDE_TOURS.length + DIVING_PACKAGES.length,
      mergulho: DIVING_PACKAGES.length,
    };
    GUIDE_CATEGORIES.forEach((c) => {
      if (c.id === 'mergulho') return;
      map[c.id] = GUIDE_TOURS.filter((t) => t.category === c.id).length;
    });
    return map;
  }, []);

  function toggleCheck(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function getTourMessage(tour: GuideTourItem): string | undefined {
    if (tour.detailedScript) return tour.detailedScript;
    const prod = tour.productId ? productById[tour.productId] : undefined;
    return prod ? visibleProductText(prod) : undefined;
  }

  function openTourScript(tour: GuideTourItem) {
    const prod = tour.productId ? productById[tour.productId] : undefined;
    const audio = tour.audioName ? audioByName[tour.audioName] : undefined;
    const messageText = getTourMessage(tour);
    const audioText = audio?.text;
    setScriptTab(messageText ? 'message' : 'audio');
    setActiveScript({
      name: tour.name,
      priceSummary: tour.priceDuration,
      priceDetail: prod?.price,
      departure: tour.departure,
      profile: tour.profile,
      mandatoryNote: tour.mandatoryNote,
      noteSeverity: tour.noteSeverity,
      url: tour.url || prod?.url,
      shortcut: prod?.shortcut,
      messageText,
      audioText,
      internalNote: prod?.note,
    });
  }

  function openPackageScript(pkg: DivingPackageItem) {
    const prod = pkg.productId ? productById[pkg.productId] : undefined;
    const tierMeta = DIVING_TIERS.find((t) => t.id === pkg.tier);
    setScriptTab('message');
    setActiveScript({
      name: pkg.name,
      priceSummary: `${pkg.price} • ${pkg.duration}`,
      priceDetail: prod?.price,
      departure: pkg.departure,
      profile: tierMeta?.profile,
      mandatoryNote: pkg.mandatoryNote,
      noteSeverity: 'warn',
      url: pkg.url || prod?.url,
      shortcut: prod?.shortcut,
      messageText: pkg.detailedScript,
      internalNote: prod?.note,
    });
  }

  function quickCopyTextWithUrl(text: string | undefined, url?: string) {
    if (!text) return;
    const full = url ? `${text}\n\n${url}` : text;
    onCopyText(full);
  }

  function renderNoteBadge(note?: string, severity: 'warn' | 'info' = 'warn') {
    if (!note) {
      return <span className="tiny muted">Sem restrição extra registrada</span>;
    }
    const isWarn = severity !== 'info';
    return (
      <div className={`sgNote ${isWarn ? 'warn' : 'info'}`}>
        {isWarn ? <AlertTriangle size={14} /> : <Info size={14} />}
        <span>{note}</span>
      </div>
    );
  }

  return (
    <section aria-labelledby="sales-guide-title">
      <div className="head">
        <div>
          <h1 id="sales-guide-title">Guia de Vendas</h1>
          <p>
            Consulta rápida para atendimento no WhatsApp: escolha a categoria, confira o
            perfil e as observações obrigatórias e copie o roteiro completo para enviar ou
            ler ao gravar áudio.
          </p>
        </div>
        <div className="actions">
          <a
            className="linkBtn"
            href="https://www.guimaps.com.br"
            target="_blank"
            rel="noopener noreferrer"
          >
            Site oficial <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Bloco fixo: Checklist antes de fechar */}
      <div
        className={`sgChecklist ${allChecked ? 'complete' : ''}`}
        role="region"
        aria-label="Checklist antes de fechar"
      >
        <div className="sgChecklistHead">
          <div className="sgChecklistTitle">
            {allChecked ? <CheckCircle2 size={18} /> : <ClipboardCheck size={18} />}
            <strong>Checklist antes de fechar</strong>
            <span className={`badge ${allChecked ? 'green' : 'amber'}`}>
              {checkedCount} de {CLOSING_CHECKLIST.length}
            </span>
          </div>
          {checkedCount > 0 && (
            <button
              type="button"
              className="ghost small"
              onClick={() => setChecked({})}
            >
              <RotateCcw size={13} /> Limpar para próximo cliente
            </button>
          )}
        </div>
        <div className="sgChecklistGrid">
          {CLOSING_CHECKLIST.map((item) => {
            const isDone = Boolean(checked[item.id]);
            return (
              <label key={item.id} className={`sgCheckItem ${isDone ? 'done' : ''}`}>
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={() => toggleCheck(item.id)}
                />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Busca e alternância Tabela / Cards */}
      <div className="searchbar" style={{ marginTop: 16 }}>
        <label className="searchwrap">
          <Search size={16} className="muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar passeio, perfil (ex.: idosos, iniciantes), saída ou roteiro..."
            aria-label="Buscar no guia de vendas"
          />
        </label>
        <div className="sgViewSwitch" role="group" aria-label="Modo de visualização">
          <button
            type="button"
            className={viewMode === 'table' ? 'active' : ''}
            onClick={() => setViewMode('table')}
            title="Visualizar em tabela"
          >
            <List size={15} /> Tabela
          </button>
          <button
            type="button"
            className={viewMode === 'cards' ? 'active' : ''}
            onClick={() => setViewMode('cards')}
            title="Visualizar em cards"
          >
            <LayoutGrid size={15} /> Cards
          </button>
        </div>
      </div>

      {/* Filtros por categoria */}
      <div className="filters" role="tablist" aria-label="Categorias de passeios">
        <button
          role="tab"
          aria-selected={selectedCat === 'all'}
          className={`chip ${selectedCat === 'all' ? 'selected' : ''}`}
          onClick={() => setSelectedCat('all')}
        >
          Todos ({categoryCounts.all})
        </button>
        {GUIDE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            role="tab"
            aria-selected={selectedCat === cat.id}
            className={`chip ${selectedCat === cat.id ? 'selected' : ''}`}
            onClick={() => setSelectedCat(cat.id)}
          >
            {cat.shortLabel} ({categoryCounts[cat.id] || 0})
          </button>
        ))}
      </div>

      {/* Seções por categoria */}
      {categoriesToShow.map((cat) => {
        // Caso especial: MERGULHO estruturado em dois blocos (Raso → Profundo)
        if (cat.id === 'mergulho') {
          if (filteredPackages.length === 0 && search.trim()) return null;

          return (
            <div className="panel sgSection" key={cat.id}>
              <div className="panelTitle">
                <div>
                  <h2 style={{ marginBottom: 2 }}>{cat.label}</h2>
                  <p className="tiny muted" style={{ margin: 0 }}>
                    {cat.description}
                  </p>
                </div>
                <span className="badge">{filteredPackages.length} pacotes</span>
              </div>

              {cat.sellingTip && (
                <div className="sgTip">
                  <Info size={16} />
                  <span>{cat.sellingTip}</span>
                </div>
              )}

              <div className="sgDivingTiers">
                {DIVING_TIERS.map((tier) => {
                  const tierPackages = filteredPackages.filter((p) => p.tier === tier.id);
                  if (tierPackages.length === 0 && search.trim()) return null;

                  return (
                    <div
                      key={tier.id}
                      className={`sgTierBlock ${tier.id === 'profundo' ? 'deep' : 'shallow'}`}
                    >
                      <div className="sgTierHeader">
                        <div className="sgTierTitleRow">
                          <span
                            className={`badge ${
                              tier.id === 'raso' ? 'green' : 'orange'
                            }`}
                          >
                            {tier.badge}
                          </span>
                          <h3>{tier.title}</h3>
                          <span className="badge neutral">
                            {tierPackages.length}{' '}
                            {tierPackages.length === 1 ? 'pacote' : 'pacotes'}
                          </span>
                        </div>
                        <p className="tiny muted" style={{ margin: '4px 0 10px' }}>
                          {tier.description}
                        </p>

                        <div className="sgTierMetaGrid">
                          <div className="sgTierMetaItem">
                            <span className="sgLabel">Perfil ideal</span>
                            <span>{tier.profile}</span>
                          </div>
                          <div className="sgTierMetaItem">
                            <span className="sgLabel">Saída / Transporte</span>
                            <span>{tier.departure}</span>
                          </div>
                        </div>

                        <div className="sgNote warn" style={{ marginTop: 10 }}>
                          <AlertTriangle size={15} />
                          <span>
                            <strong>Observação obrigatória:</strong> {tier.mandatoryNote}
                          </span>
                        </div>
                      </div>

                      <div className="sgTierPackages">
                        <div className="sgTierPackagesLabel">
                          {tier.id === 'raso'
                            ? 'Mergulhos rápidos e rasos (até 4m)'
                            : 'Pacotes de mergulho profundo (até 18m)'}
                        </div>

                        {viewMode === 'table' ? (
                          <div className="tableWrap sgTableWrap">
                            <table className="sgTable">
                              <thead>
                                <tr>
                                  <th>Pacote / Roteiro</th>
                                  <th>Valor / Duração</th>
                                  <th>O que o cliente aproveita</th>
                                  <th>Saída</th>
                                  <th>Observação obrigatória</th>
                                </tr>
                              </thead>
                              <tbody>
                                {tierPackages.map((pkg) => (
                                  <tr key={pkg.id}>
                                    <td>
                                      <div className="sgNameCell">
                                        <strong>{pkg.name}</strong>
                                        <div className="sgRowActions">
                                          <button
                                            type="button"
                                            className="sgScriptBtn"
                                            onClick={() => openPackageScript(pkg)}
                                          >
                                            <FileText size={12} /> Roteiro
                                          </button>
                                          <button
                                            type="button"
                                            className="sgMiniLink"
                                            onClick={() =>
                                              quickCopyTextWithUrl(pkg.detailedScript, pkg.url)
                                            }
                                          >
                                            Copiar msg
                                          </button>
                                          {pkg.url && (
                                            <a
                                              href={pkg.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="tiny"
                                            >
                                              Site ↗
                                            </a>
                                          )}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="sgPriceCell">
                                      <div>{pkg.price}</div>
                                      <small className="sgPriceRef">{pkg.duration}</small>
                                    </td>
                                    <td>{pkg.highlights}</td>
                                    <td>{pkg.departure}</td>
                                    <td>{renderNoteBadge(pkg.mandatoryNote, 'warn')}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="sgCardsGrid">
                            {tierPackages.map((pkg) => (
                              <article key={pkg.id} className="sgCard">
                                <div className="sgCardHead">
                                  <div>
                                    <h3>{pkg.name}</h3>
                                    <span className="sgPriceText">{pkg.price}</span>
                                    <span
                                      className="sgPriceRef"
                                      style={{ display: 'block', marginTop: 2 }}
                                    >
                                      {pkg.duration}
                                    </span>
                                  </div>
                                  <span
                                    className={`badge ${
                                      tier.id === 'raso' ? 'green' : 'orange'
                                    }`}
                                  >
                                    {tier.depth}
                                  </span>
                                </div>
                                <div className="sgCardRow">
                                  <span className="sgLabel">O que o cliente aproveita</span>
                                  <span>{pkg.highlights}</span>
                                </div>
                                <div className="sgCardRow">
                                  <span className="sgLabel">Saída</span>
                                  <span>{pkg.departure}</span>
                                </div>
                                {renderNoteBadge(pkg.mandatoryNote, 'warn')}
                                <div className="sgCardFoot">
                                  <button
                                    type="button"
                                    className="primary small"
                                    onClick={() => openPackageScript(pkg)}
                                  >
                                    <FileText size={13} /> Roteiro completo
                                  </button>
                                  <button
                                    type="button"
                                    className="outline small"
                                    onClick={() =>
                                      quickCopyTextWithUrl(pkg.detailedScript, pkg.url)
                                    }
                                  >
                                    <Copy size={13} /> Copiar msg
                                  </button>
                                  {pkg.url && (
                                    <a
                                      className="linkBtn small"
                                      href={pkg.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      Site ↗
                                    </a>
                                  )}
                                </div>
                              </article>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        // Demais categorias
        const items = filteredTours.filter((t) => t.category === cat.id);
        if (items.length === 0 && search.trim()) return null;

        return (
          <div className="panel sgSection" key={cat.id}>
            <div className="panelTitle">
              <div>
                <h2 style={{ marginBottom: 2 }}>{cat.label}</h2>
                <p className="tiny muted" style={{ margin: 0 }}>
                  {cat.description}
                </p>
              </div>
              <span className="badge">
                {items.length} {items.length === 1 ? 'opção' : 'opções'}
              </span>
            </div>

            {cat.sellingTip && (
              <div className="sgTip">
                <Info size={16} />
                <span>{cat.sellingTip}</span>
              </div>
            )}

            {items.length > 0 && viewMode === 'table' && (
              <div className="tableWrap sgTableWrap">
                <table className="sgTable">
                  <thead>
                    <tr>
                      <th>Nome / Roteiro</th>
                      <th>Preço base / Duração</th>
                      <th>Saída / Transporte</th>
                      <th>Perfil ideal</th>
                      <th>Observação obrigatória</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((tour) => {
                      const prod = tour.productId ? productById[tour.productId] : undefined;
                      const hasAudio = Boolean(tour.audioName && audioByName[tour.audioName]);
                      const msg = getTourMessage(tour);
                      const hasScript = Boolean(msg || hasAudio);
                      return (
                        <tr key={tour.id}>
                          <td>
                            <div className="sgNameCell">
                              <strong>{tour.name}</strong>
                              <div className="sgRowMeta">
                                {tour.source === 'catalogo' && (
                                  <span className="badge neutral">Catálogo 19/12</span>
                                )}
                                {tour.source === 'pendente' && (
                                  <span className="badge amber">A confirmar</span>
                                )}
                                {hasAudio && (
                                  <span className="badge orange" title="Possui roteiro de áudio">
                                    <Mic size={10} /> Áudio
                                  </span>
                                )}
                              </div>
                              <div className="sgRowActions">
                                {hasScript && (
                                  <button
                                    type="button"
                                    className="sgScriptBtn"
                                    onClick={() => openTourScript(tour)}
                                  >
                                    <FileText size={12} /> Roteiro
                                  </button>
                                )}
                                {msg && (
                                  <button
                                    type="button"
                                    className="sgMiniLink"
                                    onClick={() => quickCopyTextWithUrl(msg, tour.url)}
                                    title="Copiar mensagem completa"
                                  >
                                    Copiar msg
                                  </button>
                                )}
                                {tour.url && (
                                  <a
                                    href={tour.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="tiny"
                                  >
                                    Site ↗
                                  </a>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="sgPriceCell">
                            <div>{tour.priceDuration}</div>
                            {prod?.price && prod.price !== tour.priceDuration && (
                              <small className="sgPriceRef">{prod.price}</small>
                            )}
                          </td>
                          <td>{tour.departure}</td>
                          <td>{tour.profile}</td>
                          <td>{renderNoteBadge(tour.mandatoryNote, tour.noteSeverity)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {items.length > 0 && viewMode === 'cards' && (
              <div className="sgCardsGrid">
                {items.map((tour) => {
                  const prod = tour.productId ? productById[tour.productId] : undefined;
                  const hasAudio = Boolean(tour.audioName && audioByName[tour.audioName]);
                  const msg = getTourMessage(tour);
                  const hasScript = Boolean(msg || hasAudio);
                  return (
                    <article key={tour.id} className="sgCard">
                      <div className="sgCardHead">
                        <div>
                          <h3>{tour.name}</h3>
                          <span className="sgPriceText">{tour.priceDuration}</span>
                          {prod?.price && (
                            <span
                              className="sgPriceRef"
                              style={{ display: 'block', marginTop: 2 }}
                            >
                              Ref. 19/12: {prod.price}
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            gap: 4,
                            flexWrap: 'wrap',
                            justifyContent: 'flex-end',
                          }}
                        >
                          {hasAudio && (
                            <span className="badge orange">
                              <Mic size={10} /> Áudio
                            </span>
                          )}
                          {tour.source === 'catalogo' && (
                            <span className="badge neutral">Catálogo</span>
                          )}
                          {tour.source === 'pendente' && (
                            <span className="badge amber">A confirmar</span>
                          )}
                        </div>
                      </div>

                      <div className="sgCardRow">
                        <span className="sgLabel">Saída / Transporte</span>
                        <span>{tour.departure}</span>
                      </div>
                      <div className="sgCardRow">
                        <span className="sgLabel">Perfil ideal</span>
                        <span>{tour.profile}</span>
                      </div>

                      {renderNoteBadge(tour.mandatoryNote, tour.noteSeverity)}

                      <div className="sgCardFoot">
                        {hasScript && (
                          <button
                            type="button"
                            className="primary small"
                            onClick={() => openTourScript(tour)}
                          >
                            <FileText size={13} /> Roteiro completo
                          </button>
                        )}
                        {msg && (
                          <button
                            type="button"
                            className="outline small"
                            onClick={() => quickCopyTextWithUrl(msg, tour.url)}
                          >
                            <Copy size={13} /> Copiar msg
                          </button>
                        )}
                        {tour.url && (
                          <a
                            className="linkBtn small"
                            href={tour.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Site ↗
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {filteredTours.length === 0 && filteredPackages.length === 0 && (
        <div className="empty">
          Nenhum passeio encontrado para "{search}". Limpe a busca ou troque a categoria.
        </div>
      )}

      {/* Modal de Roteiro / Mensagem / Áudio */}
      {activeScript && (
        <div
          className="modalBackdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sg-script-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveScript(null);
          }}
        >
          <div className="modalCard">
            <div className="dialogHead">
              <div>
                <div className="replymeta" style={{ marginBottom: 4 }}>
                  {activeScript.shortcut && (
                    <span className="shortcut">{activeScript.shortcut}</span>
                  )}
                  {activeScript.audioText && (
                    <span className="badge orange">
                      <Mic size={11} /> Roteiro de áudio disponível
                    </span>
                  )}
                </div>
                <h2 id="sg-script-title">{activeScript.name}</h2>
              </div>
              <button
                type="button"
                className="dialogClose"
                aria-label="Fechar"
                onClick={() => setActiveScript(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="price" style={{ marginTop: 0, marginBottom: 12 }}>
              <span>Preço de referência e duração · 19/12/2026</span>
              {activeScript.priceDetail || activeScript.priceSummary}
              {activeScript.priceDetail &&
                activeScript.priceDetail !== activeScript.priceSummary && (
                  <div className="tiny muted" style={{ fontWeight: 400, marginTop: 3 }}>
                    {activeScript.priceSummary}
                  </div>
                )}
            </div>

            {activeScript.mandatoryNote && (
              <div
                className={`sgNote ${
                  activeScript.noteSeverity === 'info' ? 'info' : 'warn'
                }`}
                style={{ marginBottom: 14, minWidth: 0 }}
              >
                {activeScript.noteSeverity === 'info' ? (
                  <Info size={15} />
                ) : (
                  <AlertTriangle size={15} />
                )}
                <span>
                  <strong>Observação obrigatória:</strong> {activeScript.mandatoryNote}
                </span>
              </div>
            )}

            {activeScript.messageText && activeScript.audioText && (
              <div className="tabBar" role="tablist" style={{ marginBottom: 12 }}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={scriptTab === 'message'}
                  className={scriptTab === 'message' ? 'active' : ''}
                  onClick={() => setScriptTab('message')}
                >
                  <FileText size={14} /> Mensagem detalhada (WhatsApp)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={scriptTab === 'audio'}
                  className={scriptTab === 'audio' ? 'active' : ''}
                  onClick={() => setScriptTab('audio')}
                >
                  <Mic size={14} /> Roteiro para gravar áudio
                </button>
              </div>
            )}

            <div className="sgScriptBox">
              <div className="sgScriptBoxHead">
                <strong>
                  {scriptTab === 'audio' && activeScript.audioText
                    ? 'Leia em tom acolhedor (~20–40 segundos)'
                    : 'Texto completo com roteiro e observações obrigatórias (copiar ou ler)'}
                </strong>
              </div>
              <p className="sgScriptText">
                {scriptTab === 'audio' && activeScript.audioText
                  ? activeScript.audioText
                  : activeScript.messageText}
              </p>
            </div>

            {activeScript.internalNote && (
              <details className="notes" style={{ marginBottom: 12 }}>
                <summary>Informações internas e restrições (não vai na cópia)</summary>
                <p>{activeScript.internalNote}</p>
              </details>
            )}

            <div className="formactions" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {activeScript.url && (
                  <>
                    <a
                      className="linkBtn small"
                      href={activeScript.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Ver no site ↗
                    </a>
                    <button
                      type="button"
                      className="outline small"
                      onClick={() => onCopyLink(activeScript.url!)}
                    >
                      Copiar link
                    </button>
                  </>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {scriptTab === 'message' && activeScript.messageText && (
                  <button
                    type="button"
                    className="outline"
                    onClick={() => {
                      const full = activeScript.url
                        ? `${activeScript.messageText}\n\n${activeScript.url}`
                        : activeScript.messageText!;
                      setActiveScript(null);
                      onPersonalize(activeScript.name, full, activeScript.shortcut);
                    }}
                  >
                    <SlidersHorizontal size={15} /> Personalizar
                  </button>
                )}
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    if (scriptTab === 'audio' && activeScript.audioText) {
                      onCopyText(activeScript.audioText);
                    } else if (activeScript.messageText) {
                      const full = activeScript.url
                        ? `${activeScript.messageText}\n\n${activeScript.url}`
                        : activeScript.messageText;
                      onCopyText(full);
                    }
                  }}
                >
                  <Copy size={15} />{' '}
                  {scriptTab === 'audio' && activeScript.audioText
                    ? 'Copiar roteiro'
                    : 'Copiar mensagem'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
