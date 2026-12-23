export type GuideCategoryId =
  | 'mergulho'
  | 'aventura'
  | 'familia'
  | 'praias-combos'
  | 'transfers';

export interface GuideCategoryMeta {
  id: GuideCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  sellingTip?: string;
}

export interface GuideTourItem {
  id: string;
  category: GuideCategoryId;
  name: string;
  priceDuration: string;
  departure: string;
  profile: string;
  mandatoryNote?: string;
  noteSeverity?: 'warn' | 'info';
  url?: string;
  source?: 'definido' | 'catalogo' | 'pendente';
  productId?: string;
  audioName?: string;
  detailedScript?: string;
}

export interface DivingPackageItem {
  id: string;
  tier: 'raso' | 'profundo';
  name: string;
  price: string;
  duration: string;
  departure: string;
  highlights: string;
  mandatoryNote: string;
  url?: string;
  productId?: string;
  detailedScript: string;
}

export interface DivingTierMeta {
  id: 'raso' | 'profundo';
  badge: string;
  title: string;
  depth: string;
  departure: string;
  profile: string;
  mandatoryNote: string;
  description: string;
}

export interface ClosingChecklistItem {
  id: string;
  title: string;
  detail: string;
}

export const CLOSING_CHECKLIST: ClosingChecklistItem[] = [
  {
    id: 'chk-preco-vagas',
    title: 'Confirmar valor vigente, vagas e disponibilidade na data',
    detail: 'Nunca fechar reserva apenas pela tabela de referência sem checar o sistema/operador.',
  },
  {
    id: 'chk-mare-saida',
    title: 'Validar tábua de maré/clima e ponto exato de saída',
    detail: 'Deixar claro se há busca no hotel ou se o embarque é em ponto de encontro por conta do cliente.',
  },
  {
    id: 'chk-regras-inclusos',
    title: 'Revisar restrições obrigatórias e o que não está incluso',
    detail: 'Conferir idade mínima, Arrais/Motonauta, saúde, alimentação, cooler ou adicionais à parte.',
  },
];

export const GUIDE_CATEGORIES: GuideCategoryMeta[] = [
  {
    id: 'mergulho',
    label: 'Mergulho',
    shortLabel: 'Mergulho',
    description: 'Estruturado em dois níveis: primeiro o raso (até 4m) e depois o profundo (até 18m).',
    sellingTip:
      'Ordem de venda: sempre oferecer primeiro o Mergulho Raso (até 4m) e, como próximo nível, apresentar o Mergulho Profundo (até 18m).',
  },
  {
    id: 'aventura',
    label: 'Aventura e Adrenalina',
    shortLabel: 'Aventura',
    description: 'Roteiros com emoção, trilhas, mirantes e experiências diferenciadas.',
  },
  {
    id: 'familia',
    label: 'Calmo / Família / Idosos e Crianças',
    shortLabel: 'Calmo / Família',
    description: 'Passeios tranquilos, águas calmas e ritmo confortável para todas as idades.',
  },
  {
    id: 'praias-combos',
    label: 'Praias e Combos',
    shortLabel: 'Praias e Combos',
    description: 'Roteiros completos pelos litorais e pacotes de 2 a 4 dias (referência do catálogo oficial).',
  },
  {
    id: 'transfers',
    label: 'Transfers',
    shortLabel: 'Transfers',
    description: 'Deslocamentos aeroporto/hotel e traslados privativos ou compartilhados.',
    sellingTip:
      'Seção pronta para preenchimento: envie os valores, rotas e regras de bagagem/espera dos transfers para finalizar esta tabela.',
  },
];

/**
 * Blocos de nível do Mergulho (exibidos na ordem comercial: raso → profundo)
 */
export const DIVING_TIERS: DivingTierMeta[] = [
  {
    id: 'raso',
    badge: '1º oferecer',
    title: 'Mergulho Raso (até 4 metros)',
    depth: 'Até 4m',
    departure: 'A confirmar conforme pacote',
    profile: 'Iniciantes, primeira vez ou quem tem receio',
    mandatoryNote:
      'Não exige experiência anterior; depende da tábua de maré. Idade anunciada a partir de 10 anos (confirmar saúde e requisitos com o operador).',
    description:
      'Opção ideal para quem nunca mergulhou ou quer uma experiência tranquila e guiada em águas rasas, observando recifes e vida marinha com acompanhamento profissional.',
  },
  {
    id: 'profundo',
    badge: 'Próximo nível',
    title: 'Mergulho Profundo (até 18 metros)',
    depth: 'Até 18m',
    departure: 'A confirmar conforme pacote',
    profile: 'Quem quer ir além da superfície',
    mandatoryNote:
      'Exige treinamento/aula prévia, ofertada pela própria agência antes da descida; depende da tábua de maré e avaliação de segurança.',
    description:
      'Indicado para quem busca uma imersão mais completa em pontos históricos (naufrágios Queimado e/ou Alice), com equipamento, instrutor credenciado e saída embarcada.',
  },
];

/**
 * Pacotes de mergulho separados por nível (raso vs. profundo)
 * com roteiros detalhados prontos para enviar ao cliente já com observações obrigatórias.
 */
export const DIVING_PACKAGES: DivingPackageItem[] = [
  // RASO / RÁPIDOS (até 4m)
  {
    id: 'div-pkg-1',
    tier: 'raso',
    name: 'Mergulho em piscinas naturais',
    price: 'R$ 440,00/pessoa',
    duration: '3h30 total (~30 min na água)',
    departure: 'A confirmar conforme pacote (Seixas ou Picãozinho)',
    highlights: 'Belezas submersas, peixes e corais em águas calmas com orientação.',
    mandatoryNote:
      'Não exige experiência anterior. Depende da tábua de maré. Idade anunciada a partir de 10 anos; confirmar condições de saúde com o operador.',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/mergulho-em-piscinas-naturais-2',
    productId: 'COM-P-21',
    detailedScript: `Mergulho em Piscinas Naturais (Mergulho Raso — até 4m)

Como funciona o passeio:
Você explora as belezas submersas do Seixas ou de Picãozinho em uma experiência guiada de aproximadamente 30 minutos na água, observando corais e peixes com acompanhamento profissional. Ideal para iniciantes, primeira vez ou quem tem algum receio.

Duração e valor de referência:
• Duração total aproximada: 3h30 (saída + instrução + mergulho + retorno)
• Valor base: R$ 440,00 por pessoa (referência 19/12 — revalidamos na data)
• Saída: a confirmar conforme o pacote e ponto da operação

Observações obrigatórias antes de fechar:
• Não exige experiência anterior.
• Depende da tábua de maré.
• Idade anunciada a partir de 10 anos; requisitos de saúde são confirmados com o operador.

Quer que eu consulte os horários e a disponibilidade para os dias da sua viagem?`,
  },
  {
    id: 'div-pkg-2',
    tier: 'raso',
    name: 'Mergulho Buraco da Caraúna',
    price: 'A partir de R$ 550,00/pessoa',
    duration: '3h30 total (~40 min de mergulho)',
    departure: 'A confirmar conforme pacote (recifes do Seixas)',
    highlights: 'Trilha subaquática nos recifes do Seixas com fendas e paisagens marinhas.',
    mandatoryNote:
      'Não exige experiência anterior. Depende da tábua de maré, idade anunciada a partir de 10 anos e avaliação do operador.',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/combo-mergulho-em-naufragio-historico-queimado-e-alice-2',
    productId: 'COM-P-22',
    detailedScript: `Mergulho Buraco da Caraúna (Recifes do Seixas)

Como funciona o passeio:
Uma trilha subaquática guiada pelos recifes do Seixas, explorando fendas naturais e paisagens marinhas. São cerca de 40 minutos de mergulho, conforme as condições do mar no dia.

Duração e valor de referência:
• Duração total aproximada: 3h30
• Valor base: a partir de R$ 550,00 por pessoa (referência 19/12 — revalidamos na data)
• Saída: a confirmar conforme o pacote/operação

Observações obrigatórias antes de fechar:
• Não exige experiência anterior (sujeito à avaliação do operador).
• Depende da tábua de maré e condições de visibilidade do mar.
• Idade anunciada a partir de 10 anos; confirmar saúde e itens inclusos.

Posso conferir as datas livres e a tábua de maré para o seu grupo?`,
  },
  {
    id: 'div-pkg-3',
    tier: 'raso',
    name: 'Mergulho Fenda do Bico Verde',
    price: 'A partir de R$ 590,00/pessoa',
    duration: '3h30 total (~40 min de mergulho)',
    departure: 'Tambaú (confirmar ponto exato de embarque)',
    highlights: 'Trilha subaquática nos recifes de Picãozinho com equipamento e instrução.',
    mandatoryNote:
      'Não exige experiência anterior. Depende da tábua de maré. Equipamento e instrução anunciados; confirmar fotos à parte e idade (10+).',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/mergulho-nos-recifes-de-picaozinho-2',
    productId: 'COM-P-23',
    detailedScript: `Mergulho Fenda do Bico Verde (Recifes de Picãozinho)

Como funciona o passeio:
Uma trilha subaquática nos recifes de Picãozinho com cerca de 40 minutos de experiência guiada, equipamento completo e instrução profissional antes da entrada na água.

Duração e valor de referência:
• Duração total aproximada: 3h30
• Valor base: a partir de R$ 590,00 por pessoa (referência 19/12 — revalidamos na data)
• Saída: Tambaú (confirmamos o ponto exato após a reserva)

Observações obrigatórias antes de fechar:
• Não exige experiência anterior.
• Depende da tábua de maré.
• Idade anunciada a partir de 10 anos; confirmar condições de saúde e se serviço de fotos é contratado à parte.

Quer que eu verifique a disponibilidade para a sua data?`,
  },

  // PROFUNDO (até 18m)
  {
    id: 'div-pkg-4',
    tier: 'profundo',
    name: 'Mergulho em naufrágio histórico (Queimado ou Alice)',
    price: 'A partir de R$ 899,00/pessoa',
    duration: '4h a 5h total (confirmar tempo de fundo)',
    departure: 'A confirmar conforme pacote (saída embarcada)',
    highlights: 'Imersão até 18m em naufrágio histórico com equipamento e instrutor credenciado.',
    mandatoryNote:
      'Exige treinamento/aula prévia ofertada pela própria agência antes da descida. Depende da tábua de maré e confirmação do ponto (Queimado ou Alice).',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/mergulho-em-naufragio-historico-queimado-ou-alice-2',
    productId: 'COM-P-24',
    detailedScript: `Mergulho em Naufrágio Histórico — Queimado ou Alice (Mergulho Profundo — até 18m)

Como funciona o passeio:
Uma experiência marcante para quem quer ir além da superfície: mergulho embarcado em naufrágio histórico (ponto Queimado ou Alice, conforme condições da data), com equipamento completo e acompanhamento de instrutor credenciado.

Duração e valor de referência:
• Duração total aproximada: 4h a 5h (confirmar tempo exato de atividade na água)
• Valor base: a partir de R$ 899,00 por pessoa (referência 19/12 — revalidamos na data)
• Saída: embarcada (local confirmado conforme o pacote)

Observações obrigatórias antes de fechar:
• Exige treinamento/aula prévia, ofertada pela própria agência antes da descida.
• Depende da tábua de maré e condições de segurança do mar.
• Confirmar previamente qual naufrágio estará disponível (Queimado ou Alice) e os requisitos de saúde/segurança.

Quer que eu consulte os requisitos e a disponibilidade de naufrágio para a sua data?`,
  },
  {
    id: 'div-pkg-5',
    tier: 'profundo',
    name: 'Combo dois naufrágios (Queimado e Alice)',
    price: 'A partir de R$ 1.499,00/pessoa',
    duration: '4h a 5h total (confirmar roteiro na data)',
    departure: 'A confirmar conforme pacote (saída embarcada)',
    highlights: 'Experiência estendida nos naufrágios históricos Queimado e Alice com instrutor.',
    mandatoryNote:
      'Exige treinamento/aula prévia ofertada pela agência. Não prometer os dois pontos sem confirmar na data; depende da tábua de maré e segurança.',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/combo-mergulho-naufragio-queimado-e-alice-2',
    productId: 'COM-P-25',
    detailedScript: `Combo Dois Naufrágios — Queimado e Alice (Mergulho Profundo — até 18m)

Como funciona o passeio:
Para quem quer viver a experiência completa em profundidade: saída embarcada com equipamento e acompanhamento de instrutor credenciado para mergulho nos naufrágios históricos Queimado e Alice.

Duração e valor de referência:
• Duração total aproximada: 4h a 5h (validar programação exata na data)
• Valor base: a partir de R$ 1.499,00 por pessoa (referência 19/12 — revalidamos na data)
• Saída: embarcada (local confirmado conforme o pacote)

Observações obrigatórias antes de fechar:
• Exige treinamento/aula prévia, ofertada pela própria agência antes da descida.
• Depende da tábua de maré e avaliação de segurança.
• A execução nos dois pontos (Queimado e Alice) deve ser confirmada antes da reserva, conforme condições do mar no dia.

Posso consultar os pontos liberados, os requisitos e os horários para a sua viagem?`,
  },
];

export const GUIDE_TOURS: GuideTourItem[] = [
  // 2. AVENTURA E ADRENALINA
  {
    id: 'a-jetski',
    category: 'aventura',
    name: 'Jetski – Areia Vermelha',
    priceDuration: 'R$ 128,00/pessoa • 20 min',
    departure: 'Ponto de encontro (sem transporte)',
    profile: 'Jovens, casais, emoção rápida',
    mandatoryNote:
      'Pilotar sozinho exige carteira de Motonauta (Arrais); sem carteira, o passeio é feito acompanhado com instrutor.',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/embarcacao-jetski-3',
    source: 'definido',
    productId: 'COM-P-19',
    detailedScript: `Jetski – Areia Vermelha

Como funciona o passeio:
Uma experiência rápida e cheia de adrenalina na região de Areia Vermelha, com cerca de 20 minutos de passeio de jetski.

Duração e valor de referência:
• Duração: 20 minutos
• Valor base: R$ 128,00 por pessoa (referência 19/12 — revalidamos na data)
• Saída / Transporte: ponto de encontro (não inclui transporte)

Observações obrigatórias antes de fechar:
• Para pilotar sozinho é obrigatório ter carteira de Motonauta (Arrais).
• Sem carteira, o passeio é feito acompanhado com instrutor.
• Depende da tábua de maré e disponibilidade na data.

Quer que eu verifique os horários disponíveis para você?`,
  },
  {
    id: 'a-combo-sul-quadri',
    category: 'aventura',
    name: 'Combo Litoral Sul (Van + Quadriciclo)',
    priceDuration: 'R$ 270,00 (grupo) • 8h30',
    departure:
      'Busca no hotel (van) + Rota dos Mirantes de quadriciclo (Dedo de Deus, Tartarugas, Castelo da Princesa e Shopping Rural Doces Tambaba)',
    profile: 'Casais, amigos e quem curte trilha/mirantes',
    mandatoryNote:
      'Confirmar número de pessoas (R$ 270 para 1; R$ 330 para 2 na referência do catálogo) e idade mínima da garupa.',
    noteSeverity: 'info',
    url: 'https://www.guimaps.com.br/joao-pessoa/combos/4cd61f3f-e73f-4af0-8643-9f718a68ed07',
    source: 'definido',
    productId: 'COM-P-04',
    audioName: 'GM-AUD-SULQUADRI.ogg',
    detailedScript: `Combo Litoral Sul (Van + Quadriciclo)

Como funciona o passeio:
Um dia completo combinando as praias do Litoral Sul com a aventura da Rota dos Mirantes de quadriciclo, passando por:
• Mirante Dedo de Deus
• Mirante das Tartarugas
• Mirante do Castelo da Princesa
• Shopping Rural Doces Tambaba

Duração e valor de referência:
• Duração aproximada: 8h30
• Valor base: R$ 270,00 (1 pessoa) | R$ 330,00 (2 pessoas) — confirmar na data
• Saída / Transporte: busca no hotel de van (conforme região: Cabo Branco, Tambaú, Manaíra) + quadriciclo na Rota dos Mirantes

Observações obrigatórias antes de fechar:
• Quadriciclo comporta 1 a 2 pessoas por máquina.
• Confirmar idade mínima para ir na garupa (referência do catálogo: a partir de 7 anos) e regras do operador.
• Almoço e consumos à parte.

Quantas pessoas irão no passeio para eu confirmar a disponibilidade e o valor certinho?`,
  },
  {
    id: 'a-paramotor',
    category: 'aventura',
    name: 'Voo de Paramotor – Litoral Sul',
    priceDuration: 'R$ 499,99/pessoa • 15 min',
    departure: 'Busca no endereço',
    profile: 'Experiência aérea diferenciada',
    mandatoryNote:
      'Confirmar condições de vento/clima na data e restrições de peso/saúde com o operador.',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/voo-de-paramotor-2',
    source: 'definido',
    productId: 'COM-P-20',
    detailedScript: `Voo de Paramotor – Litoral Sul

Como funciona o passeio:
Uma experiência aérea diferenciada sobrevoando o visual do Litoral Sul da Paraíba, com cerca de 15 minutos de voo acompanhado por piloto habilitado.

Duração e valor de referência:
• Duração do voo: 15 minutos
• Valor base: R$ 499,99 por pessoa (referência 19/12 — revalidamos na data)
• Saída / Transporte: busca no endereço (confirmar região e ponto de decolagem na data)

Observações obrigatórias antes de fechar:
• Totalmente dependente das condições de vento e clima na data.
• Confirmar restrições de peso e saúde com o operador antes da reserva.

Quer que eu consulte a previsão e os horários disponíveis para os dias da sua viagem?`,
  },
  {
    id: 'a-quadri-avulso',
    category: 'aventura',
    name: 'Quadriciclo – Rota dos Mirantes',
    priceDuration: 'A partir de R$ 149,90/veículo • 1h30',
    departure: 'Ponto de encontro',
    profile: 'Casais e amigos que querem só a trilha dos mirantes',
    mandatoryNote: 'Preço por máquina; validar condutor, idade e regras do operador.',
    noteSeverity: 'info',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/litoral-sul-quadriciclo-mirante-dedo-de-deus-mirante-das-tartarugas-mirante-do-castelo-da-princesa-shopping-rural-2',
    source: 'catalogo',
    productId: 'COM-P-12',
    detailedScript: `Quadriciclo – Rota dos Mirantes (Litoral Sul)

Como funciona o passeio:
Trilha de quadriciclo de cerca de 1h30 passando pelos principais mirantes do Litoral Sul: Dedo de Deus, Tartarugas, Castelo da Princesa e Shopping Rural.

Duração e valor de referência:
• Duração aproximada: 1h30
• Valor base: a partir de R$ 149,90 por veículo (máquina)
• Saída / Transporte: ponto de encontro (não inclui transporte do hotel)

Observações obrigatórias antes de fechar:
• O valor é por veículo/máquina (confirmar se vai 1 ou 2 pessoas).
• Validar regras do condutor e idade mínima com o operador.

Quer que eu consulte os horários livres para a sua data?`,
  },
  {
    id: 'a-buggy-sul',
    category: 'aventura',
    name: 'Buggy Litoral Sul 1',
    priceDuration: 'R$ 780,00/veículo • 6h40',
    departure: 'Busca no hotel (conforme região)',
    profile: 'Grupos e famílias querendo privativo de buggy no sul',
    mandatoryNote: 'Confirmar capacidade do veículo e valor vigente antes de fechar.',
    noteSeverity: 'info',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/litoral-sul-01-buggy-barra-de-gramame-tambaba-coquerinho-praia-do-amor-3',
    source: 'catalogo',
    productId: 'COM-P-13',
  },
  {
    id: 'a-buggy-norte',
    category: 'aventura',
    name: 'Buggy Litoral Norte / Lucena',
    priceDuration: 'R$ 849 a R$ 1.300/veículo • 7h',
    departure: 'Busca no hotel (conforme região)',
    profile: 'Casais e grupos até 4 (buggy) ou 6 (opção 4x4)',
    mandatoryNote: 'Confirmar faixa por grupo e se balsa/taxas estão inclusas.',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/buggy-litoral-norte-3',
    source: 'catalogo',
    productId: 'COM-P-14',
  },

  // 3. CALMO, FAMÍLIA, IDOSOS E CRIANÇAS
  {
    id: 'f-areia-vermelha',
    category: 'familia',
    name: 'Catamarã Areia Vermelha',
    priceDuration: 'R$ 80,00/pessoa • 3h',
    departure: 'Praia de Camboinha',
    profile: 'Econômico, famílias com crianças, banco de areia raso',
    mandatoryNote: 'Só sai na maré baixa. Sem cooler, comida/bebida ou pets (bar pago à parte).',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/embarcacao-areia-vermelha-2',
    source: 'definido',
    productId: 'COM-P-10',
    detailedScript: `Catamarã Areia Vermelha

Como funciona o passeio:
Navegação tranquila de catamarã até o famoso banco de areia vermelha, com águas rasas e calmas — excelente opção econômica para famílias com crianças.

Duração e valor de referência:
• Duração aproximada: 3h
• Valor base: R$ 80,00 por pessoa (referência 19/12 — revalidamos na data)
• Embarque: Praia de Camboinha (ponto de encontro)

Observações obrigatórias antes de fechar:
• Só sai na maré baixa (os horários variam conforme o dia).
• Não é permitido levar cooler, alimentos, bebidas ou pets.
• O catamarã conta com bar pago à parte.

Quer que eu confira o horário da maré baixa nos dias da sua viagem?`,
  },
  {
    id: 'f-picaozinho',
    category: 'familia',
    name: 'Catamarã Picãozinho',
    priceDuration: 'R$ 100,00/pessoa • 3h30',
    departure: 'Ponto de encontro',
    profile: 'Famílias e iniciantes querendo ver peixinhos',
    mandatoryNote: 'Depende da maré baixa. Até 5 anos isentos (confirmar regra e sem cooler).',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/embarcacao-piscinas-naturais-picaozinho-3',
    source: 'definido',
    productId: 'COM-P-09',
    detailedScript: `Catamarã Piscinas Naturais de Picãozinho

Como funciona o passeio:
Passeio calmo e encantador até as piscinas naturais de Picãozinho, ótimo para famílias e iniciantes que querem ver peixinhos e águas cristalinas de perto.

Duração e valor de referência:
• Duração aproximada: 3h30
• Valor base: R$ 100,00 por pessoa (referência 19/12 — revalidamos na data)
• Embarque: ponto de encontro (confirmamos o local exato)

Observações obrigatórias antes de fechar:
• Depende da maré baixa.
• Crianças até 5 anos são isentas conforme regra do operador (confirmar na reserva).
• Não é permitido levar cooler; consumos no bar são pagos à parte.

Quer que eu verifique a tábua de maré e a disponibilidade para a sua data?`,
  },
  {
    id: 'f-seixas',
    category: 'familia',
    name: 'Catamarã Piscinas Naturais do Seixas',
    priceDuration: 'R$ 120,00/pessoa • 3h',
    departure: 'Ponto de encontro',
    profile: 'Casais, famílias e idosos buscando águas calmas',
    mandatoryNote: 'Depende da maré baixa. Sem cooler (bar pago); duração total aprox. 3h a 3h30.',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/embarcacao-catamara-piscinas-naturais-do-seixas-3',
    source: 'definido',
    productId: 'COM-P-05',
    audioName: 'GM-AUD-SEIXAS.ogg',
    detailedScript: `Catamarã Piscinas Naturais do Seixas

Como funciona o passeio:
Um dos passeios mais procurados de João Pessoa! Embarcação ampla e confortável com estrutura de toboágua, caiaque e boias (atrativos sujeitos à operação) para curtir as águas calmas do Seixas. Ideal para casais, famílias e idosos.

Duração e valor de referência:
• Duração aproximada: 3h a 3h30
• Valor base: R$ 120,00 por pessoa (referência 19/12 — revalidamos na data)
• Embarque: ponto de encontro (deslocamento por conta do cliente)

Observações obrigatórias antes de fechar:
• Depende da maré baixa.
• Crianças até 5 anos isentas na opção avulsa (acima, valor integral).
• Não é permitido levar cooler; bar pago à parte.

Quais dias vocês estarão em João Pessoa para eu conferir o melhor horário da maré?`,
  },
  {
    id: 'f-jacare',
    category: 'familia',
    name: 'Catamarã Praia do Jacaré (Pôr do sol)',
    priceDuration: 'A partir de R$ 100,00/pessoa • 3h',
    departure: 'Embarque no Jacaré',
    profile: 'Casais, famílias e idosos (passeio contemplativo)',
    mandatoryNote: 'Confirmar horários e apresentações culturais sujeitas à operação.',
    noteSeverity: 'info',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/embarcacao-praia-do-jacare-por-do-sol-2',
    source: 'catalogo',
    productId: 'COM-P-11',
  },
  {
    id: 'f-city-tour',
    category: 'familia',
    name: 'City Tour Privativo',
    priceDuration: 'R$ 400,00/veículo • 3h',
    departure: 'Transporte privativo (até 4 pessoas)',
    profile: 'Famílias e idosos que buscam conforto e história',
    mandatoryNote: 'Confirmar roteiro exato, ingressos e se inclui Litoral Norte/Jacaré.',
    noteSeverity: 'info',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/city-tour-centro-historico-centro-cultural-sao-francisco-praca-dos-tres-poderes-museu-da-casa-de-joao-pessoa-lagoa-ponto-3',
    source: 'catalogo',
    productId: 'COM-P-15',
  },

  // 4. PRAIAS E COMBOS (referência do catálogo em manualData.json)
  {
    id: 'p-combo-2',
    category: 'praias-combos',
    name: 'Combo 2 dias',
    priceDuration: 'R$ 350 (1) a R$ 850 (4) • 2 dias',
    departure: 'Conforme serviços do pacote (validar busca/embarque)',
    profile: 'Viagens curtas buscando os principais passeios',
    mandatoryNote:
      'Validar quadriciclo (não consta como item separado). Não prometer Jacaré sem confirmar.',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/combos/253bb2f3-e336-4851-aef9-37ee5145437a',
    source: 'catalogo',
    productId: 'COM-P-03',
    audioName: 'GM-AUD-COMBO2.ogg',
  },
  {
    id: 'p-combo-3',
    category: 'praias-combos',
    name: 'Combo 3 dias',
    priceDuration: 'R$ 500 (1) a R$ 2.550 (6) • 3 dias',
    departure: 'Conforme serviços do pacote (validar busca/embarque)',
    profile: 'Turistas com 3 dias livres querendo pacote pronto',
    mandatoryNote:
      'Validar quadriciclo e confirmar se piscinas são Seixas ou Picãozinho. Maré altera sequência.',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/combos/52d4bf5f-9255-49a6-ba92-84c95ae9dc23',
    source: 'catalogo',
    productId: 'COM-P-02',
    audioName: 'GM-AUD-COMBO3.ogg',
  },
  {
    id: 'p-combo-4',
    category: 'praias-combos',
    name: 'Combo 4 dias',
    priceDuration: 'R$ 485,00/adulto • 4 dias',
    departure: 'Embarque do Seixas por conta do cliente',
    profile: 'Quem tem 4+ dias e quer roteiro completo',
    mandatoryNote:
      'Horários conforme maré. Quadriciclo não listado. Reforçar deslocamento ao Seixas por conta do cliente.',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/combos/b472ee4c-7daa-4338-b12e-fb47a2dc3629',
    source: 'catalogo',
    productId: 'COM-P-01',
    audioName: 'GM-AUD-COMBO4.ogg',
  },
  {
    id: 'p-sul-1',
    category: 'praias-combos',
    name: 'Litoral Sul 1 compartilhado',
    priceDuration: 'R$ 120,00/pessoa • 8h (8h–16h)',
    departure: 'Busca em rota (confirmar região)',
    profile: 'Quem quer conhecer Praia do Amor, Gramame e Coqueirinho',
    mandatoryNote: 'Almoço não incluso. Adicionais (buggy/quadriciclo) confirmados à parte.',
    noteSeverity: 'info',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/litoral-sul-1-praia-do-amor-barra-de-gramame-e-coqueirinho-3',
    source: 'catalogo',
    productId: 'COM-P-06',
    audioName: 'GM-AUD-SUL1.ogg',
  },
  {
    id: 'p-sul-2',
    category: 'praias-combos',
    name: 'Litoral Sul 2',
    priceDuration: 'A partir de R$ 120,00/pessoa • 8h (8h–16h)',
    departure: 'Busca em rota (confirmar região)',
    profile: 'Quem busca Tambaba, Tabatinga e Praia Bela',
    mandatoryNote: 'Almoço não incluso. Confirmar horário previsto de saída/retorno.',
    noteSeverity: 'info',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/litoral-sul-2-praia-de-tambaba-praia-de-tabatinga-e-praia-bela-2',
    source: 'catalogo',
    productId: 'COM-P-08',
    audioName: 'GM-AUD-SUL2.ogg',
  },
  {
    id: 'p-norte-completo',
    category: 'praias-combos',
    name: 'Litoral Norte + Areia Vermelha + Jacaré',
    priceDuration: 'A partir de R$ 170,00/pessoa • Dia inteiro',
    departure: 'Busca em rota (confirmar região)',
    profile: 'Quem quer combinar Cabedelo, Areia Vermelha e pôr do sol',
    mandatoryNote: 'Catamarã do pôr do sol é oferta separada; verificar ingressos e maré.',
    noteSeverity: 'warn',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/litoral-norte-praias-urbanas-ilha-de-areia-vermelha-dique-de-cabedelo-fortaleza-de-santa-catarina-km-0-transamazonica-di-4',
    source: 'catalogo',
    productId: 'COM-P-07',
    audioName: 'GM-AUD-NORTE.ogg',
  },
  {
    id: 'p-pipa',
    category: 'praias-combos',
    name: 'Bate e volta para Pipa (RN)',
    priceDuration: 'A partir de R$ 138,90/pessoa • 10h',
    departure: 'Segundas, quartas e sábados (confirmar embarque)',
    profile: 'Turistas com dias extras querendo conhecer o RN',
    mandatoryNote: 'Lancha, buggy e quadriciclo são opcionais pagos à parte.',
    noteSeverity: 'info',
    url: 'https://www.guimaps.com.br/joao-pessoa/passeios/praia-de-pipa-rn-4',
    source: 'catalogo',
    productId: 'COM-P-17',
  },

  // 5. TRANSFERS (estrutura pronta — não consta no manualData.json original)
  {
    id: 't-aeroporto-hotel',
    category: 'transfers',
    name: 'Transfer Aeroporto ↔ Hotel (a cadastrar)',
    priceDuration: 'Sob consulta',
    departure: 'Aeroporto Castro Pinto / Hotéis de João Pessoa',
    profile: 'Chegada e saída de turistas, famílias com malas',
    mandatoryNote: 'Confirmar horário do voo, nº de passageiros, bagagens e valor com a operação.',
    noteSeverity: 'warn',
    source: 'pendente',
    detailedScript:
      'Transfer Aeroporto ↔ Hotel\n\nPara cotar o valor certinho e garantir o veículo ideal para vocês, me confirme por favor:\n• Data e horário previsto do voo\n• Nome do hotel ou endereço\n• Quantidade de adultos, crianças e malas\n\nObservação obrigatória: os valores variam conforme horário, rota e quantidade de bagagens.',
  },
  {
    id: 't-intermunicipal',
    category: 'transfers',
    name: 'Transfer Intermunicipal / Privativo (a cadastrar)',
    priceDuration: 'Sob consulta',
    departure: 'Sob demanda (hotel / aeroporto / outros destinos)',
    profile: 'Grupos fechados ou deslocamentos personalizados',
    mandatoryNote: 'Confirmar rota exata, tempo de espera e política de bagagem antes de cotar.',
    noteSeverity: 'warn',
    source: 'pendente',
    detailedScript:
      'Transfer Privativo / Intermunicipal\n\nTrabalhamos com traslados privativos sob consulta! Me informe:\n• Local de saída e destino\n• Data e horário desejado\n• Quantidade de pessoas e bagagens\n\nObservação obrigatória: tempo de espera e política de bagagem são confirmados na proposta antes do fechamento.',
  },
];
