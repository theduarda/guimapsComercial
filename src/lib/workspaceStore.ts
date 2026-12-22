import type {
  KanbanCard,
  KanbanColumn,
  LocalPreferences,
  NoteItem,
} from '../types';
import { uid } from './utils';

const PREFS_KEY = 'guimaps-whatsapp-manual-v1.2';
const BOARD_KEY = 'guimaps-kanban-v1';
const NOTES_KEY = 'guimaps-notes-v1';

export const DEFAULT_COLUMNS: KanbanColumn[] = [
  { id: 'backlog', title: 'A fazer', position: 0, color: '#64748b' },
  { id: 'doing', title: 'Em andamento', position: 1, color: '#e65c00' },
  { id: 'waiting', title: 'Aguardando cliente', position: 2, color: '#b45309' },
  { id: 'done', title: 'Concluído', position: 3, color: '#176e53' },
];

export function createSeedCards(): KanbanCard[] {
  const now = new Date().toISOString();
  return [
    {
      id: uid('card'),
      columnId: 'backlog',
      title: 'Revisar follow-ups de orçamentos (24h)',
      description:
        'Retornar leads que receberam proposta de Combo 2, 3 ou 4 dias ontem e ainda não responderam.',
      priority: 'alta',
      label: 'Follow-up',
      assignee: '',
      dueDate: '',
      position: 0,
      checklist: [
        { id: uid('chk'), text: 'Filtrar etiqueta Orçamento enviado', done: false },
        { id: uid('chk'), text: 'Enviar retorno educado sem insistir', done: false },
      ],
      createdBy: 'local:default',
      createdByName: 'Guimaps',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid('card'),
      columnId: 'doing',
      title: 'Conferir tabela de preços e disponibilidade',
      description:
        'Validar valores vigentes dos combos e condição do quadriciclo antes de fechar grupos.',
      priority: 'media',
      label: 'Catálogo',
      assignee: '',
      dueDate: '',
      position: 0,
      checklist: [],
      createdBy: 'local:default',
      createdByName: 'Guimaps',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid('card'),
      columnId: 'waiting',
      title: 'Confirmar horário de maré do Seixas',
      description:
        'Conferir tábua de maré para os passeios das piscinas naturais dos próximos 7 dias.',
      priority: 'media',
      label: 'Operação',
      assignee: '',
      dueDate: '',
      position: 0,
      checklist: [],
      createdBy: 'local:default',
      createdByName: 'Guimaps',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid('card'),
      columnId: 'done',
      title: 'Organizar atalhos no WhatsApp Business',
      description:
        'Respostas rápidas essenciais e links prioritários configurados para atendimento.',
      priority: 'baixa',
      label: 'WhatsApp',
      assignee: '',
      dueDate: '',
      position: 0,
      checklist: [],
      createdBy: 'local:default',
      createdByName: 'Guimaps',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function createSeedNotes(ownerId: string, ownerName: string): NoteItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: uid('note'),
      title: 'Lembretes compartilhados do comercial',
      content:
        '• Sempre validar preço e disponibilidade antes de enviar proposta oficial.\n• No Combo 4 dias, lembrar que o deslocamento ao embarque do Seixas é por conta do cliente.\n• Atualizar os cards no quadro Atividades ao avançar cada atendimento.',
      visibility: 'shared',
      color: 'orange',
      pinned: true,
      ownerId,
      ownerName: ownerName || 'Equipe Guimaps',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid('note'),
      title: 'Minhas anotações privadas',
      content:
        'Espaço pessoal para rascunhos, metas do dia e lembretes rápidos que só você vê.\nVocê pode alternar qualquer nota entre Privada e Compartilhada quando quiser.',
      visibility: 'private',
      color: 'cream',
      pinned: false,
      ownerId,
      ownerName: ownerName || 'Você',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function loadLocalPrefs(): LocalPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { seller: '', favorites: [] };
    const parsed = JSON.parse(raw) as Partial<LocalPreferences>;
    return {
      seller: typeof parsed.seller === 'string' ? parsed.seller : '',
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
    };
  } catch {
    return { seller: '', favorites: [] };
  }
}

export function saveLocalPrefs(prefs: LocalPreferences): boolean {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      ...prefs,
    }));
    return true;
  } catch {
    return false;
  }
}

export interface LocalBoardData {
  columns: KanbanColumn[];
  cards: KanbanCard[];
}

export function loadLocalBoard(): LocalBoardData {
  try {
    const raw = localStorage.getItem(BOARD_KEY);
    if (!raw) {
      const seed: LocalBoardData = {
        columns: DEFAULT_COLUMNS,
        cards: createSeedCards(),
      };
      saveLocalBoard(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<LocalBoardData>;
    const columns =
      Array.isArray(parsed.columns) && parsed.columns.length > 0
        ? parsed.columns
        : DEFAULT_COLUMNS;
    const cards = Array.isArray(parsed.cards) ? parsed.cards : [];
    return { columns, cards };
  } catch {
    return { columns: DEFAULT_COLUMNS, cards: createSeedCards() };
  }
}

export function saveLocalBoard(board: LocalBoardData): boolean {
  try {
    localStorage.setItem(BOARD_KEY, JSON.stringify(board));
    return true;
  } catch {
    return false;
  }
}

export function loadLocalNotes(ownerId: string, ownerName: string): NoteItem[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) {
      const seed = createSeedNotes(ownerId, ownerName);
      saveLocalNotes(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as NoteItem[]) : [];
  } catch {
    return createSeedNotes(ownerId, ownerName);
  }
}

export function saveLocalNotes(notes: NoteItem[]): boolean {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

// ---------- Mapeamento Supabase <-> App ----------

export interface DbKanbanColumn {
  id: string;
  title: string;
  position: number;
  color: string;
}

export interface DbKanbanCard {
  id: string;
  column_id: string;
  title: string;
  description: string;
  priority: 'baixa' | 'media' | 'alta' | 'urgente';
  label: string;
  assignee: string;
  due_date: string | null;
  position: number;
  checklist: { id: string; text: string; done: boolean }[] | null;
  created_by: string | null;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export interface DbNote {
  id: string;
  title: string;
  content: string;
  visibility: 'private' | 'shared';
  color: 'cream' | 'orange' | 'green' | 'blue' | 'yellow';
  pinned: boolean;
  owner_id: string;
  owner_name: string;
  created_at: string;
  updated_at: string;
}

export function fromDbColumn(row: DbKanbanColumn): KanbanColumn {
  return {
    id: row.id,
    title: row.title,
    position: row.position ?? 0,
    color: row.color || '#e65c00',
  };
}

export function fromDbCard(row: DbKanbanCard): KanbanCard {
  return {
    id: row.id,
    columnId: row.column_id,
    title: row.title,
    description: row.description || '',
    priority: row.priority || 'media',
    label: row.label || '',
    assignee: row.assignee || '',
    dueDate: row.due_date || '',
    position: row.position ?? 0,
    checklist: Array.isArray(row.checklist) ? row.checklist : [],
    createdBy: row.created_by || '',
    createdByName: row.created_by_name || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toDbCard(card: KanbanCard) {
  return {
    id: card.id,
    column_id: card.columnId,
    title: card.title,
    description: card.description,
    priority: card.priority,
    label: card.label,
    assignee: card.assignee,
    due_date: card.dueDate || null,
    position: card.position,
    checklist: card.checklist,
    created_by: card.createdBy || null,
    created_by_name: card.createdByName,
  };
}

export function fromDbNote(row: DbNote): NoteItem {
  return {
    id: row.id,
    title: row.title || '',
    content: row.content || '',
    visibility: row.visibility === 'shared' ? 'shared' : 'private',
    color: row.color || 'cream',
    pinned: Boolean(row.pinned),
    ownerId: row.owner_id,
    ownerName: row.owner_name || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toDbNote(note: NoteItem) {
  return {
    id: note.id,
    title: note.title,
    content: note.content,
    visibility: note.visibility,
    color: note.color,
    pinned: note.pinned,
    owner_id: note.ownerId,
    owner_name: note.ownerName,
  };
}
