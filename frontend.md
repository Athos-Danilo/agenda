# Especificação Técnica e Arquitetura de Frontend — **Tarefas** (React + Vite)

Este documento unifica a análise completa dos **8 protótipos** localizados em `Protótipos/` (`01-boas-vindas` a `08-configuracoes-perfil`) com a arquitetura definitiva de **produção em React + Vite + TypeScript**, incorporando bibliotecas atuais do ecossistema, coreografia de animações com **Motion** (`motion/react`), animações de texto estilo Apple Keynote, notificações sofisticadas com **Sonner** e melhorias funcionais/UX acima do protótipo estático.

> **Papel deste documento:** Junto com os arquivos visuais em `Protótipos/`, este guia serve como blueprint direto para gerar e estruturar o projeto real do frontend.

---

## 1. Stack Tecnológica Atualizada (React + Vite)

| Camada | Tecnologia / Pacote | Import / Papel no Projeto |
| :--- | :--- | :--- |
| **Core & Build** | **React 19** + **Vite** (`react-ts`) + **TypeScript** | Base tipada com HMR instantâneo e bundling otimizado |
| **Roteamento** | **`react-router`** (v7+) | Rotas públicas (`/` boas-vindas, `/login`, `/cadastro`) e rotas protegidas do app (`/agenda`, `/tarefas`, `/tarefas/nova`, `/tarefas/:id/editar`, `/compostas`, `/perfil`) |
| **Estilização** | **Tailwind CSS v4** (`tailwindcss` + `@tailwindcss/vite`) | Configuração *CSS-first* (`@import "tailwindcss";` + `@theme`) mapeando literalmente os 16 tokens monocromáticos e o `#0066CC` dos protótipos |
| **Animações & Gestos** | **`motion`** (`import { ... } from "motion/react"`) | Sucessor oficial do Framer Motion: transições compartilhadas (`layoutId`), entradas *staggered*, animações de texto, barras de progresso e reordenação (`Reorder.Group`) |
| **Notificações Toast** | **`sonner`** | Toasts empilháveis estilo Apple com blur vítreo, ícones minimalistas, swipe para dispensar e ação inline (*Desfazer*) |
| **Drawers & Modais** | **`vaul`** (`^1.1.1+`) + Dialog acessível | Bottom sheets com gesto de arrastar para fechar no mobile (fiel ao `.sheet-handle` dos protótipos) e modais centralizados no desktop |
| **Estado de Servidor** | **`@tanstack/react-query`** (v5) | Cache, revalidação automática, *Skeleton loading* e **Optimistic UI** ao concluir tarefas/subtarefas ou mudar prioridades |
| **Estado Global de UI** | **`zustand`** | Estado leve da sessão Google, preferências sincronizadas, painéis retráteis (`calendarHidden`, `selectorHidden`), centro de alertas e paleta `⌘K` |
| **Formulários & Validação** | **`react-hook-form`** + **`zod`** + **`@hookform/resolvers`** | Validação declarativa e acessível nas telas `02`, `03`, `06` e `08` |
| **Datas & Calendário** | **`date-fns`** (v4, locale `ptBR`) | Geração real de meses/semanas, início de semana configurável (Segunda ou Domingo), formatação relativa (`Hoje`, `Ontem`, `Amanhã`) e fusos horários |
| **Iconografia** | **`lucide-react`** | Ícones lineares minimalistas (`strokeWidth={1.7}`) para interface geral + componentes SVG exclusivos da marca **TAREFAS** e **Google** |
| **Command Palette** *(Upgrade)* | **`cmdk`** | Menu rápido (`Ctrl+K` / `⌘K`) para buscar tarefas, navegar entre telas ou criar uma tarefa de qualquer lugar do app |

### 1.1. Setup Base Recomendado

```bash
npm create vite@latest tarefas-web -- --template react-ts
cd tarefas-web
npm install react-router @tanstack/react-query zustand motion sonner vaul lucide-react react-hook-form zod @hookform/resolvers date-fns cmdk
npm install -D tailwindcss @tailwindcss/vite
```

---

## 2. Sistema de Design Extraído dos Protótipos (Preservado 100%)

A identidade visual aprovada nos protótipos segue o padrão **Apple Minimalista monocromático claro + Azul Safira `#0066CC`**. **Regra estrita: nunca usar preto puro (`#000000`) nem cinza quase preto (`#111111`)** em textos, bordas ou fundos; o tom mais escuro da escala base é `--g-26` (`#5c5c68`).

### 2.1. Escala Monocromática (16 Tons) & Azul de Destaque

| Token CSS | Hex | Aplicação Semântica |
| :--- | :--- | :--- |
| `--w-100` | `#ffffff` | Superfícies principais: painéis flutuantes, cards elevados, botões claros, modais |
| `--w-98` | `#fcfcfd` | Cards de lista, formulários e painéis de pré-visualização |
| `--w-96` | `#fafafa` | Fundo base das telas públicas (`01`–`03`), colunas do quadro e cards secundários |
| `--w-94` | `#f7f7f9` | Fundo base do aplicativo (`04`–`08`), inputs readonly, pills suaves e tarefas concluídas |
| `--w-91` | `#f3f3f6` | Poços (`--bg-well`), pills de data, badge `Média` |
| `--g-88` | `#eeeef2` | Moldura do shell (`05`–`08`), trilhos de progresso e divisórias sutis |
| `--g-84` | `#e7e7ec` | Bordas de cards, inputs, switches e seções |
| `--g-80` | `#dfdfe6` | Bordas hairline (`--border-hairline`) e conectores verticais da árvore (`07`) |
| `--g-75` | `#d5d5de` | Bordas de destaque suave, trilho do switch desligado e handle do bottom sheet |
| `--g-70` | `#cacad4` | Bordas de controles e checkboxes |
| `--g-62` | `#b8b8c4` | Contorno de checks pendentes e hover de bordas |
| `--g-54` | `#a3a3b0` | Numeração dos pilares (`01`..`04`) em repouso |
| `--g-46` | `#8e8e9b` | `--text-subtle`: horários auxiliares, labels de navegação mobile inativos |
| `--g-38` | `#787886` | `--text-muted`: descrições em `Agrave Pro`, subtítulos |
| `--g-32` | `#686875` | `--text-body`: texto padrão |
| `--g-26` | `#5c5c68` | `--text-strong`: títulos, texto principal, badge de prioridade `Alta`, botão de ação destrutiva |
| `--accent` | `#0066cc` | CTAs primários, prioridade `Urgente`, barra de progresso, item ativo, foco e switch ligado |
| `--accent-hover` | `#0055ad` | Hover de botões primários |
| `--accent-deep` | `#00448a` | Textos sobre `--accent-soft` e alertas de validação |
| `--accent-soft` | `#eef5ff` | Fundo de tags `Composta`, KPI ativo e halo de foco |
| `--accent-tint` | `#d6e6ff` | Borda de cards/tags em foco azul |

### 2.2. Mapeamento CSS-First no Tailwind CSS v4 (`src/styles/tokens.css`)

```css
@import "tailwindcss";

@theme {
  --color-w-100: #ffffff;
  --color-w-98: #fcfcfd;
  --color-w-96: #fafafa;
  --color-w-94: #f7f7f9;
  --color-w-91: #f3f3f6;
  --color-g-88: #eeeef2;
  --color-g-84: #e7e7ec;
  --color-g-80: #dfdfe6;
  --color-g-75: #d5d5de;
  --color-g-70: #cacad4;
  --color-g-62: #b8b8c4;
  --color-g-54: #a3a3b0;
  --color-g-46: #8e8e9b;
  --color-g-38: #787886;
  --color-g-32: #686875;
  --color-g-26: #5c5c68;

  --color-accent: #0066cc;
  --color-accent-hover: #0055ad;
  --color-accent-deep: #00448a;
  --color-accent-soft: #eef5ff;
  --color-accent-tint: #d6e6ff;

  --font-outfit: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-agrave: 'Agrave Pro', Georgia, serif;
  --font-bogle: 'BBH Bogle', 'Outfit', sans-serif;

  --ease-apple: cubic-bezier(0.22, 1, 0.36, 1);
}
```

### 2.3. Tipografia e Regras Editoriais

- **Carregamento no `index.html`:**
  ```html
  <link
    href="https://fonts.googleapis.com/css2?family=Agrave+Pro:wght@100;200;300;400;500;600;700&family=BBH+Bogle&family=Outfit:wght@100..900&display=swap"
    rel="stylesheet"
  />
  ```
- **`font-synthesis: style weight;`** obrigatório no `body` para síntese fiel dos itálicos em `Agrave Pro`.
- **Papel de cada família:**
  - `Outfit` (`200`–`700`): títulos principais, botões, navegação, campos, datas e títulos de tarefas.
  - `Agrave Pro` (`400`–`700`, uso frequente de `italic`): subtítulos narrativos, descrições de tarefas, citações e hints explicativos.
  - `BBH Bogle` (`400`, com `letter-spacing: 0.03em`–`0.16em`): logotipo `TAREFAS`, kickers uppercase (`ARQUITETURA DO SEU TEMPO`, `VISÃO GERAL E FILTROS`), números `01`–`04`, iniciais de avatares e contadores numéricos de KPIs/percentuais.
- **Regra editorial sem travessões:** evitar `—` e `–` em todo texto exibido na UI; usar `|` ou `·` como separadores (`10:00 | 2h`, `HOJE | DOMINGO, 29 NOV`).

---

## 3. Coreografia com **Motion** (`motion/react`) e Animações de Texto

Todas as animações devem soar **precisas, leves e responsivas** (física Apple com alto amortecimento, sem saltos exagerados) e respeitar automaticamente as preferências do sistema operacional com `<MotionConfig reducedMotion="user">` envolvendo toda a aplicação.

### 3.1. Presets de Física e Transição (`src/lib/motion.ts`)

- **Curva padrão (UI & Texto):** `APPLE_EASE = [0.22, 1, 0.36, 1]`
- **Mola suave (Layouts & Shared Elements):** `APPLE_SPRING = { type: "spring", stiffness: 360, damping: 34, mass: 0.9 }`
- **Microinteração tátil:** `whileTap={{ scale: 0.975 }}` nos botões `.btn-sso`, `.pill-btn`, `.kpi-card` e `.cal-day-btn`.

### 3.2. Suíte de Animações de Texto (`src/components/ui/AnimatedText.tsx`)

Para atender ao requisito de animações de texto com alto padrão estético:

1. **`<SplitTextReveal />` (Hero da `01-boas-vindas`, cabeçalhos da `02` e `03`):**
   - Divide frases preservando os destaques de peso/itálico (`Outfit` + `Agrave Pro` itálico) e anima cada bloco/palavra em *stagger* curto (`delayChildren: 0.08`, `staggerChildren: 0.045`):
   - `initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}` -> `animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}` com `APPLE_EASE`.
2. **`<AnimatedNumber />` (KPIs da `05`, percentuais `0%`–`100%` na `04`/`07`, contadores da `08`):**
   - Interpolação fluida usando `useSpring` + `useTransform` do `motion/react` sempre que o usuário conclui ou adiciona tarefas/subtarefas.
3. **`<CrossfadeText />` (`AnimatePresence mode="wait"`):**
   - Usado quando o texto muda dinamicamente no mesmo espaço: mudança da data selecionada na `04-agenda`, mudança do badge `Tarefa simples` <-> `Composta (X etapas)` na `06`, e mensagens de status do OAuth (`Validando credenciais...`) na `02` e `03`.
4. **`<BrandLockupMotion />` (Emblema `TAREFAS · agenda`):**
   - Reproduz com Motion o efeito de entrada + pulso safira único no ícone (`icon-ring-pulse`) e o reflexo diagonal (`shimmerSweep`) ao abrir as telas `01`–`03`.

### 3.3. Animações Estruturais e Interativas nas Telas do App

| Onde Aplicar | Recurso `motion/react` | Comportamento |
| :--- | :--- | :--- |
| **Sidebar Desktop (`04`–`08`)** | `layoutId="sidebarActivePill"` | A pílula branca elevada desliza fluidamente entre *Agenda*, *Gestão*, *Nova Tarefa*, *Compostas* e *Perfil* |
| **Bottom Nav Mobile** | `layoutId="mobileNavActivePill"` | Destaque azul suave desliza entre as abas inferiores ao trocar de rota |
| **Seletor Lista vs Quadro (`05`) & Chips** | `layoutId="viewModeTab"` / `layoutId="prioFilterPill"` | Indicador de aba ativa acompanha o clique sem corte seco |
| **Painel Calendário (`04`) & Lista (`07`)** | `AnimatePresence` + `layout` | Ao clicar em *Ocultar calendário* / *Ocultar lista*, o painel recolhe suavemente e `.timeline-panel` / `.tree-panel` expande com `layout` transition |
| **Subtarefas na Timeline (`04`)** | `AnimatePresence initial={false}` | `Recolher/Expandir Subtarefas` anima altura e opacidade (`height: 0 -> "auto"`) |
| **Barras de Progresso (`04`, `05`, `06`, `07`)** | `motion.div animate={{ width: `${pct}%` }}` | Crescimento elástico suave conforme o usuário conclui etapas |
| **Reordenação de Subtarefas (`06`, `07`)** | `<Reorder.Group>` & `<Reorder.Item>` | Drag-and-drop fluido por toque/mouse mantendo também os botões `↑` / `↓` acessíveis por teclado |
| **Cartões de Tarefa & Quadro (`04`, `05`, `07`)** | `layout="position"` + `AnimatePresence` | Cards se reposicionam suavemente ao filtrar, buscar, ordenar ou concluir/excluir itens |
| **Transições de Etapas (`02`, `03`)** | `AnimatePresence mode="wait"` | Deslize sutil (`x` / `opacity` + `blur`) entre Login -> Loading -> Sucesso e Etapa 01 -> Etapa 02 -> Resumo |

---

## 4. Sistema de Notificações de Alto Padrão (**Sonner** + **Lembretes In-App**)

Para elevar as notificações simples de `.toast-banner` dos protótipos para uma experiência premium coerente com a estética Apple:

### 4.1. Toasts Estilizados com `sonner` (`src/components/ui/Toaster.tsx`)

- **Aparência visual customizada:** fundo vítreo branco (`rgba(255, 255, 255, 0.9)` com `backdrop-filter: blur(20px) saturate(180%)`), borda `1px solid var(--g-80)`, `border-radius: 18px`, sombra `--shadow-lg`, título em `Outfit 600` (`--text-strong`) e descrição secundária opcional em `Agrave Pro` (`--text-muted`).
- **Acento discreto:** ícones Lucide em `#0066CC` (`CheckCircle2`, `BellRing`, `Sparkles`, `Trash2`, `AlertCircle`).
- **Posicionamento responsivo:** `bottom-right` no desktop e `top-center` acima do conteúdo no mobile (evitando colisão com `.mobile-bottom-nav`).
- **Interações de nível produção com botão de ação:**
  - Excluir tarefa (`05`, `06`) ou remover subtarefa (`06`, `07`) dispara toast com botão **`Desfazer`** por 5 segundos antes/revertendo a ação!
  - Concluir todas as etapas de uma tarefa composta dispara toast celebratório discreto: *"Entrega concluída (100%)"* quando `notifComposite === true`.
  - Copiar e-mail (`08`), salvar perfil (`08`) e exportar `.json` (`08`) usam toasts limpos com feedback claro.

### 4.2. Centro de Lembretes e Motor Client-Side de Alertas (`04`–`08`)

Conectado diretamente às preferências configuradas pelo usuário na tela `08-configuracoes-perfil`:

- **Sino/Indicador sutil no Header (ou badge no perfil):** lista notificações disparadas na sessão (ex.: *"Em 15 min: Lançamento da versão 2.0 (Urgente)"*, *"Todas as 3 etapas de Apresentação de resultados concluídas"*).
- **Respeito às regras da Tela `08`:**
  - Só agenda lembretes visuais quando `notifUrgent === true` respeitando a antecedência escolhida (`notifLead`: `0`, `10`, `15`, `30` ou `60` min).
  - Respeita a janela **Não Perturbe (22:00 às 07:00)** quando `notifDnd === true`.
  - Reproduz timbre sintetizado ultra suave via Web Audio API (ou áudio curto local) apenas se `notifSound !== 'silencioso'`, diferenciando `suave` e `cristal` sem dependências externas pesadas.

---

## 5. Layout, Responsividade e Navegação (Do Protótipo para SPA Real)

### 5.1. Shell Full-Bleed do Aplicativo (`src/components/layout/AppShell.tsx`)

Mantém exatamente a anatomia visual das telas `04`–`08`:
- **Desktop (`>= 841px`):**
  - Shell ocupando `100vw` x `100dvh` sem margens externas brancas (`padding: 14px` interno em `04` ou moldura `--g-88` com painéis flutuantes brancos `rounded-[18px]` / `rounded-[22px]`).
  - Sidebar esquerda responsiva (`204px` -> `180px` -> `162px`) contendo: marca `TAREFAS`, links principais (`Agenda`, `Gestão de Tarefas`, `Nova Tarefa`, `Compostas`, `Prioridades`) e rodapé fixo (`Perfil e Ajustes`, `Ajuda`, `Trocar conta`).
  - Layouts em **2 colunas** (`05`, `06`, `08`) e **3 colunas com coluna central retrátil** (`04` Calendário e `07` Seletor de Compostas).
- **Mobile (`<= 840px`):**
  - Sidebar recolhida.
  - `MobileHeader` sticky com branding, título/seletor contextual e avatar do usuário.
  - Navegação inferior fixa (`MobileBottomNav`) com **5 destinos**: `Agenda` (`/agenda`), `Tarefas` (`/tarefas`), botão circular elevado `+` (`/tarefas/nova` ou sheet rápido na agenda), `Compostas` (`/compostas`), `Conta` (`/perfil` ou gaveta de conta).
  - Sheets/Modais convertidos automaticamente para `Vaul` Drawer deslizante de baixo para cima com alça superior.

### 5.2. Fundo Atmosférico em Produção (`01`–`03`)

- Nos protótipos, `01-boas-vindas` inclui 5 variações alternáveis pelo botão temporário `.bg-switcher-bar`.
- **Evolução para o app real:** remover o widget flutuante temporário de demonstração (`.bg-switcher-bar`) e adotar um fundo limpo definitivo (recomendação: **Grade Arquitetônica `bg-grid`** combinada ao brilho safira suave de **`bg-porcelain`**, com alternativa opcional configurável apenas se desejado futuramente).

---

## 6. Melhorias Planejadas Sobre os Protótipos (Checklist de Elevação)

Além de traduzir fielmente todas as funcionalidades já construídas nas telas `01` a `08` de `Protótipos/`, a versão em React + Vite deve incluir estas melhorias essenciais de produto:

1. **Datas Reais e Calendário Vivo (`date-fns` v4):**
   - Substituir a data fixa `2026-11-29` pela data real do sistema, mantendo suporte a navegação livre entre meses/anos e marcação automática de `Hoje`, `Ontem` e `Amanhã`.
   - Conectar de verdade a preferência **Início da semana** (`segunda` vs `domingo` da Tela `08`) aos cabeçalhos e grids do calendário desktop e do drawer mobile na `04-agenda`.
2. **Aplicação Integral das Preferências da Tela `08` em Todo o App:**
   - **Tela inicial padrão (`defaultView`):** ao entrar por `/login` ou `/cadastro`, redirecionar automaticamente para `/agenda`, `/tarefas?view=board` ou `/tarefas?view=list` conforme escolha do usuário.
   - **Duração padrão (`defaultDuration`):** pré-selecionar na `04` (Quick Create) e na `06` (Nova Tarefa).
   - **Calendário oculto (`hideCalendarByDefault`) e subtarefas expandidas (`expandSubtasksByDefault`):** refletir automaticamente na inicialização da `04-agenda`.
   - **Foto e Tema do Avatar (`avatarUrl` e `avatarTheme`):** componente único `<UserAvatar />` consumido em todas as telas (`04`–`08`) para sincronia instantânea ao enviar foto ou trocar tema (`sapphire`, `graphite`, `silver`, `soft-blue`).
3. **Melhorias Diretas na `04-agenda`:**
   - Adicionar menu de ações rápidas sutis no hover/toque de cada card da timeline (`Editar` -> `06`, `Excluir` com toast *Desfazer*), além do link já existente `Ver árvore completa ->` (`07`).
   - Indicador sutil de horário atual (*"linha do agora"*) quando visualizando o dia de hoje.
4. **Command Palette Global (`⌘K` / `Ctrl+K` com `cmdk`):**
   - Pressionar `⌘K` ou `Ctrl+K` em qualquer tela logada abre um modal translúcido estilo Spotlight/Raycast para: buscar qualquer tarefa, pular para qualquer tela ou digitar `"Nova: ..."` e criar uma tarefa na hora.
5. **Crop / Compressão Segura no Upload de Foto (`08`):**
   - Validar tipo/tamanho no cliente (`max 5MB`, `JPG/PNG/WEBP`), redimensionar preview no canvas antes do upload `multipart/form-data` para o backend, evitando strings Base64 pesadas no navegador.
6. **Optimistic UI + Skeleton States + Error Boundaries:**
   - Estados de carregamento elegantes com skeletons monocromáticos (`--w-91` / `--g-88`) durante requisições ao backend; cliques em checkboxes respondem em `0ms` otimisticamente com reversão automática + toast caso a API retorne erro.
7. **Acessibilidade & Qualidade:**
   - Focus-trap nativo nos modais/drawers (`vaul` / Dialog), atalhos por teclado (`Esc`, `↑`/`↓`), contraste mínimo WCAG AA em todos os tons de cinza sobre branco (`#787886` / `#686875` / `#5c5c68`) e testes unitários/E2E nos fluxos críticos.

---

## 7. Estrutura de Pastas Proposta para o Projeto React + Vite

```text
src/
├── app/
│   ├── router.tsx                 # Rotas React Router v7 + Guard de sessão Google
│   ├── providers.tsx              # QueryClientProvider, MotionConfig(reducedMotion="user"), Toaster (Sonner)
│   └── CommandPalette.tsx         # Atalho global Cmd/Ctrl + K
├── styles/
│   ├── tokens.css                 # @import "tailwindcss"; + @theme (16 tons + #0066CC + fontes)
│   └── globals.css                # font-synthesis, scrollbars discretos, utilitários
├── lib/
│   ├── api.ts                     # Cliente HTTP (fetch/axios + refresh token automático)
│   ├── motion.ts                  # Presets APPLE_EASE, APPLE_SPRING e variants compartilhados
│   ├── date.ts                    # Helpers date-fns (ptBR, segunda/domingo, Hoje/Ontem/Amanhã)
│   └── sound.ts                   # Feedback sonoro discreto opcional (respeitando prefs da Tela 08)
├── stores/
│   ├── useAuthStore.ts            # Usuário conectado, avatar, sessão e logout
│   └── useUiStore.ts              # Estado de painéis retráteis, QuickCreateSheet, centro de alertas
├── types/
│   └── domain.ts                  # Interfaces TypeScript: UserProfile, UserPreferences, Task, Subtask, Priority
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx           # Moldura full-bleed (desktop 2/3 colunas + mobile header & 5-tab nav)
│   │   ├── DesktopSidebar.tsx     # Barra lateral esquerda com layoutId ativo
│   │   ├── MobileHeader.tsx       # Header sticky mobile
│   │   └── MobileBottomNav.tsx    # Bottom bar 4 itens (01-03) e 5 itens (04-08)
│   └── ui/
│       ├── BrandLockup.tsx        # Emblema TAREFAS · agenda animado com Motion
│       ├── AnimatedText.tsx       # SplitTextReveal, AnimatedNumber, CrossfadeText
│       ├── PriorityPill.tsx       # Badges Baixa, Média, Alta, Urgente e RESERVADO
│       ├── ProgressBar.tsx        # Barra de progresso animada com Motion
│       ├── ResponsiveSheet.tsx    # Dialog desktop / Vaul bottom sheet no mobile
│       ├── UserAvatar.tsx         # Foto real, temas rápidos ou iniciais BBH Bogle
│       ├── Switch.tsx             # Switch estilo Apple iOS
│       └── GoogleSsoButton.tsx    # Botões esculpidos Conectar / Começar com Google
└── features/
    ├── welcome/                   # Tela 01: Hero, 4 Pilares, Rodapé e modais institucionais
    ├── auth/                      # Telas 02 e 03: Login Google OAuth, contas recentes, Onboarding 2 etapas
    ├── agenda/                    # Tela 04: Calendário retrátil, tira semanal mobile, Timeline + QuickCreate
    ├── tasks-management/          # Tela 05: KPIs clicáveis, filtros avançados, Lista + Board 4 colunas
    ├── task-editor/               # Tela 06: Criar/Editar tarefa, compositor + vincular, LivePreviewCard
    ├── composite-tree/            # Tela 07: Painel seletor retrátil + Árvore hierárquica + Reorder
    └── profile-settings/          # Tela 08: Foto/avatar, notificações, prefs, backup JSON, apagar conta
```

---

## 8. Mapa de Módulos, Rotas e Contratos de Tela (`01` a `08`)

| Tela Protótipo | Rota React Sugerida | Principais Componentes & Estados |
| :--- | :--- | :--- |
| `01-boas-vindas` | `/` | `BrandLockup`, `SplitTextReveal` no headline, `GoogleSsoButton` (`/login`, `/cadastro`), `PillarCard` (4x), `Footer` + `ResponsiveSheet` informativo |
| `02-login` | `/login` | Transição `AnimatePresence` (`default` -> `loading` -> `success`), seleção de conta/e-mail Google, toggle `keepSigned` |
| `03-cadastro` | `/cadastro` | Barra de progresso 2 etapas, permissões transparentes + termos LGPD, chips de foco (`Pessoal`, `Trabalho`, `Estudos`), visão inicial e resumo |
| `04-agenda` | `/agenda` | `CalendarPanel` retrátil, `HiddenCalQuickbar`, `MobileWeekStrip`, `TimelineSlot` com `AnimatePresence` nas subtarefas, `QuickCreateSheet` |
| `05-gestao-tarefas` | `/tarefas` | 4 `KpiCard` com `AnimatedNumber`, toolbar de busca/filtros, switch `Lista` vs `Por Prioridade` (4 colunas Kanban) via `?view=board&sort=priority` |
| `06-cadastro-tarefa` | `/tarefas/nova` e `/tarefas/:id/editar` | Form `react-hook-form` + `zod`, seletor 4 prioridades, switch `blocked`, compositor de subtarefas com `Reorder.Group` + modal *Vincular tarefa existente* + `LivePreviewCard` |
| `07-detalhes-tarefa` | `/compostas` e `/compostas/:id` | `SelectorPanel` retrátil (ou strip horizontal mobile), cartão raiz com barra de progresso `AnimatedNumber`, `TreeBranches` com `Reorder.Group`, ciclo de prioridade e inclusão/vínculo de etapas |
| `08-configuracoes-perfil` | `/perfil` | Editor de foto + presets de avatar, dados da conta Google (`email` readonly + copiar), notificações, preferências sincronizadas, cartão lateral com estatísticas, exportação `.json` e modal duplo de confirmação (`APAGAR`) |
