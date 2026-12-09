# Frontend do Tarefas (React + Vite + TypeScript)

Aplicação web construída seguindo os protótipos visuais em `Protótipos/`, o guia de arquitetura em `frontend.md` e as regras em português de `rules_spontaneous.md`.

## 1. Executar em Desenvolvimento

```powershell
cd frontend
npm install
npm run dev
```

O servidor sobe em `http://localhost:5173`. Por padrão, as requisições para `/api` e `/uploads` são redirecionadas pelo proxy do Vite para o backend Node.js em `http://127.0.0.1:8000` (ajustável via `.env` com `VITE_API_URL` em produção).

## 2. Testes, Tipagem e Build

```powershell
cd frontend
npm test
npx tsc --noEmit
npm run build
```

## 3. Fluxos Implementados

- **Público (`/` | `/login` | `/cadastro`):** Boas-vindas com `TextoDividido` e 4 pilares, login com e-mail/senha, recuperação de senha via pergunta secreta e cadastro completo em 2 etapas.
- **Agenda (`/agenda`):** Calendário real mensal/semanal (`date-fns`), alternância de início da semana (`segunda` / `domingo`), painel retrátil, linha do tempo com ações rápidas e `Desfazer`, criação rápida e progresso automático.
- **Gestão de Tarefas (`/tarefas`):** 4 KPIs interativos com `NumeroAnimado`, busca e filtros por status e composição, além de ordenação por data/título.
- **Editor de Tarefa (`/tarefas/nova` e `/tarefas/:id/editar`):** `react-hook-form` + `zod`, inclusão e ordenação de subtarefas simples com drag-and-drop (`Reorder.Group`) e cartão de pré-visualização ao vivo.
- **Perfil (`/perfil`):** Edição de nome, e-mail, foco, bio e tema de avatar, upload e recorte seguro no canvas, personalização de cores (fundo e destaque), alteração de senha e pergunta secreta, preferências sincronizadas, backup `.json`, restauração de exemplos e exclusão dupla de conta (`APAGAR`).
- **Produtividade Global:** Paleta rápida (`Ctrl + K` / `⌘ + K`) com `cmdk` e Centro de Alertas conectado às preferências.
