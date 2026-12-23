import type { GuideCardItem, GuideStageId, ManualData } from '../types';

export interface GuideStageMeta {
  id: GuideStageId;
  number: number;
  title: string;
  description: string;
}

export const GUIDE_STAGES: GuideStageMeta[] = [
  {
    id: 'acolher',
    number: 1,
    title: 'Acolher',
    description:
      'Acolher com nome, apresentação e confiança. Responder ao interesse inicial antes de sugerir outros produtos.',
  },
  {
    id: 'qualificar',
    number: 2,
    title: 'Qualificar',
    description:
      'Descobrir datas de chegada/saída e quantos dias efetivamente livres para passeio; depois adultos, crianças/idades, hospedagem, interesses e restrições.',
  },
  {
    id: 'recomendar',
    number: 3,
    title: 'Recomendar',
    description:
      'Recomendar o combo ou passeio adequado aos dias e ao perfil, sem bombardear o cliente com todo o catálogo. Se preferir individual, respeitar.',
  },
  {
    id: 'despertar',
    number: 4,
    title: 'Despertar desejo',
    description:
      'Mostrar uma experiência real com vídeo curto, áudio explicativo se útil, link oficial e uma pergunta.',
  },
  {
    id: 'orcar',
    number: 5,
    title: 'Orçar',
    description:
      'Conferir preço, unidade de cobrança, quantidade/idades, disponibilidade, maré, inclusão/extra, embarque e condições; enviar orçamento simples.',
  },
  {
    id: 'fechar',
    number: 6,
    title: 'Fechar',
    description:
      'Confirmar dados mínimos, enviar instrução/link de pagamento oficial, explicar confirmação e voucher; registrar no CRM e agendar a próxima ação.',
  },
];

const GUIDE_CARDS_KEY = 'guimaps-guide-cards-v2';

const DEFAULT_STAGE_MAP: Record<string, GuideStageId> = {
  // 1. Acolher
  'COM-QR-001': 'acolher',
  'COM-QR-002': 'acolher',
  // 2. Qualificar
  'COM-QR-003': 'qualificar',
  'COM-QR-004': 'qualificar',
  'COM-QR-005': 'qualificar',
  'COM-QR-006': 'qualificar',
  // 3. Recomendar (sugestão de combo + catálogo + todos os 31 produtos)
  'COM-QR-007': 'recomendar',
  'COM-QR-021': 'recomendar',
  // 4. Despertar desejo
  'COM-QR-008': 'despertar',
  'COM-QR-009': 'despertar',
  // 5. Orçar
  'COM-QR-010': 'orcar',
  'COM-QR-011': 'orcar',
  'COM-QR-012': 'orcar',
  'COM-QR-016': 'orcar',
  // 6. Fechar
  'COM-QR-013': 'fechar',
  'COM-QR-014': 'fechar',
  'COM-QR-015': 'fechar',
  'COM-QR-017': 'fechar',
  'COM-QR-018': 'fechar',
  'COM-QR-019': 'fechar',
  'COM-QR-020': 'fechar',
};

/**
 * Classifica todas as 52 respostas rápidas originais (21 gerais + 31 produtos)
 * dentro das 6 etapas do Guia de Atendimento.
 */
export function buildDefaultGuideCards(data: ManualData): GuideCardItem[] {
  const generalMapped: GuideCardItem[] = data.general.map((r) => ({
    id: r.id,
    stage: DEFAULT_STAGE_MAP[r.id] || 'recomendar',
    shortcut: r.shortcut,
    title: r.title,
    text: r.text,
    category: r.category,
    priority: r.priority,
    price: r.price,
    url: r.url,
    note: r.note,
  }));

  const productsMapped: GuideCardItem[] = data.products.map((r) => ({
    id: r.id,
    stage: DEFAULT_STAGE_MAP[r.id] || 'recomendar',
    shortcut: r.shortcut,
    title: r.title,
    text: r.text,
    category: r.category,
    priority: r.priority,
    price: r.price,
    url: r.url,
    note: r.note,
  }));

  const all = [...generalMapped, ...productsMapped];

  const stageOrder: Record<GuideStageId, number> = {
    acolher: 1,
    qualificar: 2,
    recomendar: 3,
    despertar: 4,
    orcar: 5,
    fechar: 6,
  };

  return all.sort((a, b) => {
    const stageDiff = stageOrder[a.stage] - stageOrder[b.stage];
    if (stageDiff !== 0) return stageDiff;
    // Dentro de Recomendar: Sugerir combo primeiro, depois produtos por prioridade, catálogo no fim
    if (a.id === 'COM-QR-007') return -1;
    if (b.id === 'COM-QR-007') return 1;
    if (a.id === 'COM-QR-021') return 1;
    if (b.id === 'COM-QR-021') return -1;
    const pa = a.priority ?? 999;
    const pb = b.priority ?? 999;
    return pa - pb;
  });
}

export function loadGuideCards(data: ManualData): GuideCardItem[] {
  try {
    const raw = localStorage.getItem(GUIDE_CARDS_KEY);
    if (!raw) return buildDefaultGuideCards(data);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return buildDefaultGuideCards(data);
    return parsed as GuideCardItem[];
  } catch {
    return buildDefaultGuideCards(data);
  }
}

export function saveGuideCards(cards: GuideCardItem[]): boolean {
  try {
    localStorage.setItem(GUIDE_CARDS_KEY, JSON.stringify(cards));
    return true;
  } catch {
    return false;
  }
}
