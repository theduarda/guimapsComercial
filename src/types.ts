export type PageKey = 'board' | 'notes' | 'sales-guide' | 'guide' | 'prices' | 'audio';

export interface ReplyItem {
  id: string;
  shortcut: string;
  text: string;
  title: string;
  category: string;
  priority?: number;
  url?: string;
  price?: string;
  note?: string;
}

export interface AudioItem {
  name: string;
  text: string;
}

export interface ManualData {
  general: ReplyItem[];
  products: ReplyItem[];
  audios: AudioItem[];
  prices: string[][];
  flow: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  position: number;
  color: string;
}

export type CardPriority = 'baixa' | 'media' | 'alta' | 'urgente';

export interface CardChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface KanbanCard {
  id: string;
  columnId: string;
  title: string;
  description: string;
  priority: CardPriority;
  label: string;
  assignee: string;
  dueDate: string; // YYYY-MM-DD or ''
  position: number;
  checklist: CardChecklistItem[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export type NoteVisibility = 'private' | 'shared';
export type NoteColor = 'cream' | 'orange' | 'green' | 'blue' | 'yellow';

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  visibility: NoteVisibility;
  color: NoteColor;
  pinned: boolean;
  ownerId: string;
  ownerName: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserIdentity {
  id: string;
  name: string;
  email?: string;
  isCloud: boolean;
}

export type GuideStageId =
  | 'acolher'
  | 'qualificar'
  | 'recomendar'
  | 'despertar'
  | 'orcar'
  | 'fechar';

export interface GuideCardItem {
  id: string;
  stage: GuideStageId;
  shortcut: string;
  title: string;
  text: string;
  category?: string;
  priority?: number;
  price?: string;
  url?: string;
  note?: string;
}

export interface LocalPreferences {
  seller: string;
  favorites: string[];
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}
