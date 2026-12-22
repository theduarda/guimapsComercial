import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { AudioItem, ManualData, ReplyItem } from '../types';
import { exportCsv, norm, placeholders } from '../lib/utils';

const FILTERS = [
  'Todos',
  'Atendimento',
  'Combos',
  'Praias e catamarã',
  'Aventura',
  'Roteiros especiais',
  'Mergulho',
  'Lanchas',
  'Fechamento',
  'Follow-up',
];

const STEP_TITLES = [
  'Acolher',
  'Qualificar',
  'Recomendar',
  'Despertar desejo',
  'Orçar',
  'Fechar',
];

const AUDIO_TITLES = [
  'Combo 4 dias',
  'Combo 3 dias',
  'Combo 2 dias',
  'Litoral Sul 1 + quadriciclo',
  'Piscinas naturais do Seixas',
  'Litoral Sul 1',
  'Litoral Norte',
  'Litoral Sul 2',
  'Como explicar a maré',
];

function visibleText(r: ReplyItem): string {
  return r.url ? r.text.replace('\n\n' + r.url, '') : r.text;
}

interface ReplyCardProps {
  r: ReplyItem;
  isFav: boolean;
  onToggleFav: (id: string) => void;
  onCopy: (r: ReplyItem) => void;
  onEdit: (r: ReplyItem) => void;
  onCopyLink: (url: string) => void;
}

function ReplyCard({
  r,
  isFav,
  onToggleFav,
  onCopy,
  onEdit,
  onCopyLink,
}: ReplyCardProps) {
  return (
    <article className={`reply ${(r.priority ?? 99) <= 5 ? 'priority' : ''}`}>
      <div className="replyhead">
        <div>
          <div className="replymeta">
            {(r.priority ?? 99) <= 5 && (
              <span className="badge orange">Prioridade {r.priority}</span>
            )}
            <span className="shortcut">{r.shortcut}</span>
          </div>
          <h3>{r.title}</h3>
          <span className="tiny muted">{r.category}</span>
        </div>
        <button
          className={`iconBtn ${isFav ? 'fav' : ''}`}
          aria-pressed={isFav}
          aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          onClick={() => onToggleFav(r.id)}
        >
          {isFav ? '★' : '☆'}
        </button>
      </div>
      {r.price && (
        <div className="price">
          <span>Preço de referência · 19/12/26</span>
          {r.price}
        </div>
      )}
      <div className="message">{visibleText(r)}</div>
      <div className="replyfooter">
        <button className="primary" onClick={() => onCopy(r)}>
          Copiar resposta
        </button>
        <button onClick={() => onEdit(r)}>Personalizar</button>
        {r.url && (
          <>
            <a
              className="linkBtn"
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Passeio ↗
            </a>
            <button className="small" onClick={() => onCopyLink(r.url!)}>
              Copiar link
            </button>
          </>
        )}
      </div>
      {r.note && (
        <details className="notes">
          <summary>Informações internas e restrições</summary>
          <p>{r.note}</p>
        </details>
      )}
    </article>
  );
}

interface LibraryViewProps {
  data: ManualData;
  favorites: string[];
  onToggleFav: (id: string) => void;
  onCopy: (r: ReplyItem) => void;
  onEdit: (r: ReplyItem) => void;
  onCopyLink: (url: string) => void;
  onGoGuide: () => void;
}

export function LibraryView({
  data,
  favorites,
  onToggleFav,
  onCopy,
  onEdit,
  onCopyLink,
  onGoGuide,
}: LibraryViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todos');
  const [favoriteOnly, setFavoriteOnly] = useState(false);

  const all = useMemo(() => [...data.general, ...data.products], [data]);

  const items = useMemo(() => {
    const q = norm(search.trim());
    const filtered = all.filter((r) => {
      const cat =
        filter === 'Todos' ||
        (filter === 'Atendimento' ? r.id.startsWith('COM-QR') : r.category === filter);
      if (!cat) return false;
      if (favoriteOnly && !favorites.includes(r.id)) return false;
      if (!q) return true;
      const hay = norm(
        [r.id, r.title, r.shortcut, r.text, r.price, r.note, r.category].join(' ')
      );
      return q.split(/\s+/).every((t) => hay.includes(t));
    });
    if (filter === 'Todos' && !q && !favoriteOnly) {
      return [...data.products.slice(0, 5), ...data.general, ...data.products.slice(5)];
    }
    return filtered;
  }, [all, data, filter, favoriteOnly, favorites, search]);

  return (
    <section aria-labelledby="library-title">
      <div className="head">
        <div>
          <h1 id="library-title">Respostas rápidas</h1>
          <p>
            Encontre o texto, personalize e copie para o WhatsApp. Use os produtos na
            ordem de prioridade, de acordo com o perfil e os dias disponíveis do cliente.
          </p>
        </div>
        <div className="actions">
          <button
            className="outline"
            onClick={() =>
              exportCsv('Guimaps_Respostas_Rapidas.csv', [
                [
                  'ID',
                  'Versão',
                  'Status',
                  'Prioridade',
                  'Atalho',
                  'Produto',
                  'Mensagem',
                  'URL',
                  'Preço interno',
                  'Data de verificação',
                  'Notas internas',
                ],
                ...all.map((r) => [
                  r.id,
                  '1.1',
                  'RASCUNHO',
                  r.priority || '',
                  r.shortcut,
                  r.title,
                  visibleText(r),
                  r.url || '',
                  r.price || '',
                  '2026-12-19',
                  r.note || '',
                ]),
              ])
            }
          >
            Exportar biblioteca CSV
          </button>
        </div>
      </div>

      <div className="banner">
        <div>
          <h2>Venda a experiência completa 🌴</h2>
          <p>
            Comece pelo interesse do cliente, descubra quantos dias ele ficará na cidade
            e ofereça o combo que realmente faz sentido.
          </p>
        </div>
        <button onClick={onGoGuide}>Ver fluxo de atendimento →</button>
      </div>

      <div className="stats libraryStats">
        <div className="stat">
          <span>Respostas gerais</span>
          <strong>{data.general.length}</strong>
          <small>Atendimento e fechamento</small>
        </div>
        <div className="stat">
          <span>Produtos</span>
          <strong>{data.products.length}</strong>
          <small>Links oficiais do catálogo</small>
        </div>
        <div className="stat">
          <span>Favoritos locais</span>
          <strong>{favorites.length}</strong>
          <small>Acesso rápido</small>
        </div>
      </div>

      <div className="searchbar">
        <label className="searchwrap">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar passeio, pergunta, atalho ou palavra-chave..."
            aria-label="Pesquisar respostas"
          />
        </label>
        <button
          className={favoriteOnly ? 'primary' : 'outline'}
          aria-pressed={favoriteOnly}
          onClick={() => setFavoriteOnly((v) => !v)}
        >
          {favoriteOnly ? '★ Favoritos' : '☆ Favoritos'}
        </button>
        <button
          className="outline"
          onClick={() => {
            setSearch('');
            setFilter('Todos');
            setFavoriteOnly(false);
          }}
        >
          Limpar
        </button>
      </div>

      <div className="filters" aria-label="Filtrar respostas">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`chip ${filter === f ? 'selected' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="resultline">
        <span>
          {items.length} de {all.length} respostas
        </span>
        <span>Notas internas nunca são incluídas na cópia.</span>
      </div>

      <div className="cards">
        {items.length === 0 ? (
          <div className="empty">
            Nenhuma resposta encontrada. Experimente outro termo ou limpe os filtros.
          </div>
        ) : (
          items.map((r) => (
            <ReplyCard
              key={r.id}
              r={r}
              isFav={favorites.includes(r.id)}
              onToggleFav={onToggleFav}
              onCopy={onCopy}
              onEdit={onEdit}
              onCopyLink={onCopyLink}
            />
          ))
        )}
      </div>
    </section>
  );
}

interface GuideViewProps {
  data: ManualData;
  onCopy: (r: ReplyItem) => void;
  onEdit: (r: ReplyItem) => void;
}

function CompactCard({
  r,
  onCopy,
  onEdit,
}: {
  r: ReplyItem;
  onCopy: (r: ReplyItem) => void;
  onEdit: (r: ReplyItem) => void;
}) {
  return (
    <div style={{ padding: '11px 0', borderBottom: '1px solid var(--line)' }}>
      <div className="replymeta">
        <span className="shortcut">{r.shortcut}</span>
        <strong>{r.title}</strong>
      </div>
      <p
        style={{
          margin: '7px 0 9px',
          fontSize: 13,
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
        }}
      >
        {visibleText(r)}
      </p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button className="small primary" onClick={() => onCopy(r)}>
          Copiar
        </button>
        <button className="small" onClick={() => onEdit(r)}>
          Personalizar
        </button>
        {r.url && (
          <a
            className="linkBtn small"
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver passeio ↗
          </a>
        )}
      </div>
    </div>
  );
}

export function GuideView({ data, onCopy, onEdit }: GuideViewProps) {
  const flowSteps = useMemo(
    () => data.flow.split('\n').filter((l) => /^\d\./.test(l)),
    [data.flow]
  );

  return (
    <section aria-labelledby="guide-title">
      <div className="head">
        <div>
          <h1 id="guide-title">Guia de atendimento</h1>
          <p>Do primeiro contato à confirmação da reserva, sem perder a naturalidade.</p>
        </div>
      </div>

      <div className="steps">
        {flowSteps.map((line, i) => (
          <article key={i} className="step">
            <span className="stepnum">{i + 1}</span>
            <h3>{STEP_TITLES[i] || `Etapa ${i + 1}`}</h3>
            <p>{line.replace(/^\d\.\s*/, '')}</p>
          </article>
        ))}
      </div>

      <div className="grid2" style={{ marginTop: 16 }}>
        <div className="panel">
          <h2>Abordagem humanizada</h2>
          <p className="muted">
            Poucas perguntas por vez. Primeiro, acolher. Depois, qualificar e oferecer valor.
          </p>
          {data.general.slice(0, 7).map((r) => (
            <CompactCard key={r.id} r={r} onCopy={onCopy} onEdit={onEdit} />
          ))}
        </div>
        <div className="panel">
          <h2>Prioridade comercial</h2>
          <p className="muted">
            Adequar o roteiro aos dias e preferências; não forçar maior pacote.
          </p>
          {data.products.slice(0, 5).map((r) => (
            <CompactCard key={r.id} r={r} onCopy={onCopy} onEdit={onEdit} />
          ))}
        </div>
      </div>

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
          avulso.
        </div>
      </div>

      <div className="panel">
        <h2>Fechamento e follow-up</h2>
        <p className="muted">
          Confirme preço e disponibilidade, dados da proposta, pagamento e voucher no painel
          oficial.
        </p>
        {data.general.slice(11, 20).map((r) => (
          <CompactCard key={r.id} r={r} onCopy={onCopy} onEdit={onEdit} />
        ))}
        <p className="tip" style={{ marginTop: 12 }}>
          Follow-up no prazo combinado. Se não houver prazo: após 24h, depois 48–72h e
          encerre respeitosamente, salvo próximo contato acordado. Não insistir diante de
          negativa.
        </p>
      </div>
    </section>
  );
}

interface PricesViewProps {
  data: ManualData;
  favorites: string[];
  onToggleFav: (id: string) => void;
  onCopy: (r: ReplyItem) => void;
  onEdit: (r: ReplyItem) => void;
  onCopyLink: (url: string) => void;
}

export function PricesView({
  data,
  favorites,
  onToggleFav,
  onCopy,
  onEdit,
  onCopyLink,
}: PricesViewProps) {
  const [adults, setAdults] = useState('2');
  const row = useMemo(
    () => data.prices.slice(1).find((r) => Number(r[0]) === Number(adults)),
    [data.prices, adults]
  );

  return (
    <section aria-labelledby="prices-title">
      <div className="head">
        <div>
          <h1 id="prices-title">Combos e valores</h1>
          <p>
            Referência interna do catálogo de 19/12/2026. Não é cotação nem confirmação de
            vagas.
          </p>
        </div>
      </div>

      <div className="panel">
        <div className="panelTitle">
          <h2>Tabela por grupo de adultos</h2>
          <span className="badge amber">Revalidar antes de vender</span>
        </div>
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                {data.prices[0].map((col, i) => (
                  <th key={i} className={i ? 'money' : ''}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.prices.slice(1).map((r, ri) => (
                <tr key={ri}>
                  {r.map((cell, ci) => (
                    <td key={ci} className={ci ? 'money' : ''}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="tiny muted" style={{ marginTop: 12 }}>
          Combo de 4 dias: multiplicação simples de R$ 485 por adulto. Outras colunas:
          faixas publicadas. Não extrapolar crianças, veículos ou grupos fora da tabela.
        </p>
        <div className="warn">
          Combo 2 e 3 dias: o quadriciclo aparece no anúncio, mas a inclusão precisa ser
          validada. No combo 4 dias, o deslocamento ao embarque do Seixas é por conta do
          cliente, conforme descrição.
        </div>
      </div>

      <div className="panel">
        <h2>Consulta rápida</h2>
        <p className="muted">
          Escolha a quantidade para comparar as opções, sem gerar cotação oficial.
        </p>
        <div className="field" style={{ maxWidth: 250 }}>
          <label htmlFor="adults-input">Quantidade de adultos</label>
          <input
            id="adults-input"
            type="number"
            min={1}
            max={10000}
            value={adults}
            inputMode="numeric"
            onChange={(e) => setAdults(e.target.value)}
          />
        </div>
        <div className="stats" style={{ marginTop: 12, marginBottom: 0 }}>
          {data.prices[0].slice(1).map((label, i) => (
            <div key={i} className="stat">
              <span>{label}</span>
              <strong>{row ? row[i + 1] : 'Consultar'}</strong>
              <small>Valor total de referência</small>
            </div>
          ))}
        </div>
      </div>

      <div className="cards">
        {data.products.slice(0, 4).map((r) => (
          <ReplyCard
            key={r.id}
            r={r}
            isFav={favorites.includes(r.id)}
            onToggleFav={onToggleFav}
            onCopy={onCopy}
            onEdit={onEdit}
            onCopyLink={onCopyLink}
          />
        ))}
      </div>
    </section>
  );
}

interface AudioViewProps {
  audios: AudioItem[];
  onCopyAudio: (audio: AudioItem) => void;
}

export function AudioView({ audios, onCopyAudio }: AudioViewProps) {
  return (
    <section aria-labelledby="audio-title">
      <div className="head">
        <div>
          <h1 id="audio-title">Roteiros de áudio</h1>
          <p>
            Textos prontos para cada vendedor gravar com a própria voz. Não é necessário
            enviar ou armazenar nenhum áudio neste manual.
          </p>
        </div>
      </div>

      <div className="banner">
        <div>
          <h2>Grave como se estivesse conversando</h2>
          <p>
            Use tom acolhedor, fale por cerca de 20–40 segundos, evite preços fixos e
            confirme as condições da operação. Envie somente o áudio relevante à dúvida do
            cliente.
          </p>
        </div>
      </div>

      <div className="cards">
        {audios.map((a, i) => (
          <article key={a.name} className="reply">
            <h3>{AUDIO_TITLES[i] || a.name}</h3>
            <div className="message">{a.text}</div>
            <div className="replyfooter">
              <button className="primary" onClick={() => onCopyAudio(a)}>
                Copiar roteiro
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

interface EditMessageModalProps {
  item: { title: string; shortcut?: string; baseText: string; originalText: string } | null;
  onClose: () => void;
  onCopyText: (text: string, isTemplate?: boolean) => Promise<boolean>;
}

export function EditMessageModal({
  item,
  onClose,
  onCopyText,
}: EditMessageModalProps) {
  const [text, setText] = useState(item?.baseText || '');
  const [vars, setVars] = useState<Record<string, string>>({});

  if (!item) return null;

  const tags = placeholders(item.baseText);
  const remainingTags = placeholders(text);

  function updateVar(tag: string, value: string) {
    const next = { ...vars, [tag]: value };
    setVars(next);
    let updated = item!.baseText;
    Object.entries(next).forEach(([k, v]) => {
      if (v.trim()) updated = updated.replaceAll(k, v.trim());
    });
    setText(updated);
  }

  return (
    <div
      className="modalBackdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modalCard">
        <div className="dialogHead">
          <div>
            <h2>{item.title}</h2>
            <p className="muted tiny" style={{ margin: '4px 0 0' }}>
              {item.shortcut ? `${item.shortcut} · ` : ''}revise antes de enviar
            </p>
          </div>
          <button className="dialogClose" aria-label="Fechar" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {tags.length > 0 && (
          <div className="formgrid">
            {tags.map((tag) => (
              <div key={tag} className="field">
                <label>{tag.slice(1, -1)}</label>
                <input
                  value={vars[tag] || ''}
                  onChange={(e) => updateVar(tag, e.target.value)}
                  placeholder={tag.slice(1, -1).toLowerCase()}
                />
              </div>
            ))}
          </div>
        )}

        <div className="field">
          <label htmlFor="edit-message-text">Mensagem para copiar</label>
          <textarea
            id="edit-message-text"
            style={{ minHeight: 220 }}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        {remainingTags.length > 0 && (
          <div className="warn" style={{ marginBottom: 10 }}>
            Há campos entre colchetes. Preencha ou ajuste antes de enviar ao cliente.
          </div>
        )}

        <div className="formactions">
          <button
            className="outline"
            onClick={() => {
              setVars({});
              setText(item.baseText);
            }}
          >
            Restaurar modelo
          </button>
          <button
            className="outline"
            title="Para cadastrar no sistema de respostas rápidas, inclusive campos variáveis"
            onClick={() => onCopyText(item.originalText, true)}
          >
            Copiar modelo original
          </button>
          <button
            className="primary"
            onClick={async () => {
              if (remainingTags.length > 0) return;
              if (await onCopyText(text, false)) onClose();
            }}
            disabled={remainingTags.length > 0}
          >
            Copiar mensagem
          </button>
        </div>
      </div>
    </div>
  );
}
