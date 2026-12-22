# Guimaps | Central Comercial

Sistema comercial da **Guimaps** construído com **Vite + React + TypeScript**, mantendo o manual de vendas original e adicionando:

- **Atividades (Kanban estilo Trello)**: substitui o antigo checklist por um quadro de colunas personalizáveis, arrastar e soltar, prioridades, etiquetas, responsável, prazo e checklist interno por cartão.
- **Bloco de notas (Privado vs. Compartilhado)**: cada nota pode ser marcada individualmente como **Privada** (pessoal) ou **Compartilhada** (visível para toda a equipe), com cores, fixação no topo e busca.
- **Manual de vendas preservado**: `Respostas rápidas` (52), `Guia de atendimento`, `Combos e valores` e `Roteiros de áudio` (9) mantidos com os mesmos textos e funcionalidades do manual original.
- **Modo local + Supabase (opcional)**: funciona imediatamente via `localStorage` (com backup em JSON) e já vem pronto para conectar ao **Supabase** gratuito com login, tempo real e privacidade garantida via Row Level Security (RLS).

## Como rodar localmente

```bash
npm install
npm run dev
```

Para gerar o build de produção:

```bash
npm run build
npm run preview
```

## Como ativar sincronização em nuvem (Supabase gratuito)

1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. Abra o **SQL Editor** e execute todo o conteúdo de [`supabase/schema.sql`](./supabase/schema.sql).
3. Em **Project Settings → API**, copie a **Project URL** e a **anon public key**.
4. Você pode configurá-las de duas formas:
   - **Pela interface**: clique em **Modo local** no topo do sistema → aba **Configurar Supabase**.
   - **Por variáveis de ambiente**: crie um arquivo `.env` baseado em `.env.example` (ou adicione os secrets `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no GitHub Actions para o deploy no GitHub Pages).

## Deploy no GitHub Pages

O repositório já inclui o workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).
No GitHub, basta ativar **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Estrutura principal

```text
src/
  App.tsx                  # Shell, navegação, auth/realtime Supabase e fallback local
  styles.css               # Identidade visual Guimaps + estilos do Kanban e Notas
  types.ts                 # Tipos TypeScript
  data/manualData.json     # Dados originais do manual de vendas (fácil de editar)
  lib/supabase.ts          # Cliente Supabase (env ou configuração salva no navegador)
  lib/workspaceStore.ts    # Persistência local + mapeamento Supabase
  components/
    KanbanView.tsx         # Quadro Trello / Kanban
    NotesView.tsx          # Bloco de notas privado / compartilhado
    ManualViews.tsx        # Respostas rápidas, Guia, Combos/valores e Áudios
    CloudModal.tsx         # Login, config Supabase e backup/restauração JSON
supabase/
  schema.sql               # Tabelas, políticas RLS e realtime
```
