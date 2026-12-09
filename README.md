# Tarefas

Aplicação web de agenda diária e gestão de tarefas com back-end em Node.js, Express e TypeScript (PostgreSQL e MongoDB) e front-end em React, Vite e TypeScript, seguindo a paleta oficial Grafite Escuro e Menta.

## Funcionalidades

- Acesso completo com cadastro, login, renovação de sessão e recuperação de senha por pergunta secreta.
- Agenda diária (`/agenda`) com calendário mensal, panorama do mês, busca no dia, criação rápida, tarefas para o dia todo empilhadas no topo, validação de conflito de horário, subtarefas compostas e lembretes antes do início.
- Gestão de tarefas (`/tarefas`) com indicadores de totais, filtros por status e composição, ordenação e busca geral.
- Editor de tarefas (`/tarefas/nova` e `/tarefas/:id/editar`) com opção para o dia todo, subtarefas reordenáveis e prévia ao vivo.
- Configurações de perfil (`/perfil`) com foto ou iniciais de avatar, alteração de senha e pergunta secreta, preferências de notificação e sistema, exportação em `.json` e exclusão definitiva da conta.

## Estrutura do projeto

- `backend/`: API REST em Node.js + Express + TypeScript, persistência principal em PostgreSQL e registro de logs em MongoDB.
- `frontend/`: Aplicação React com Vite, Tailwind CSS, React Router, TanStack Query e Zustand.

## Como executar localmente

Pré-requisitos: Node.js, PostgreSQL e MongoDB em execução.

### 1. Back-end

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run db:migrar
npm run dev
```

Ajuste `DATABASE_URL`, `DIRECT_DATABASE_URL` e `MONGODB_URI` no arquivo `backend/.env` antes de iniciar. A API sobe em `http://127.0.0.1:8000`.

### 2. Front-end

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

A aplicação web sobe em `http://localhost:5173` com proxy configurado para `/api` e `/uploads`.

## Build e verificação de tipos

No back-end:

```powershell
cd backend
npm run typecheck
npm run build
```

No front-end:

```powershell
cd frontend
npm run build
```
