# Especificação Técnica e Arquitetura de Backend - **Tarefas** (Node.js + Express + TypeScript)

Este documento descreve a arquitetura atual do backend do aplicativo **Tarefas**, implementado em **Node.js + Express + TypeScript**, com arquitetura híbrida de bancos de dados (**PostgreSQL** + **MongoDB**), seguindo **SOLID**, **Repository / Unit of Work** e **TDD**.

---

## 1. Stack Tecnológica

| Camada | Desenvolvimento Local | Produção |
| :--- | :--- | :--- |
| **Runtime & Linguagem** | Node.js 22+ + TypeScript (`tsx`) | Node.js 22+ (`npm start` via `dist/servidor.js`) |
| **Framework Web & Validação** | **Express** + **Zod** + `dotenv` | **Express** Web Service (`render.yaml`) |
| **Banco Relacional** | **PostgreSQL** (`pg` com pool + transações) | **Neon** / PostgreSQL gerenciado (`?sslmode=require`) |
| **Banco NoSQL** | **MongoDB** (`mongodb` driver oficial) | **MongoDB Atlas** (`mongodb+srv://...`) |
| **Autenticação & Segurança** | JWT HS256 (`jsonwebtoken`) + `crypto.scryptSync` | Mesma implementação (`CHAVE_SECRETA` via env) |
| **Upload e Processamento** | `multer` + `sharp` (redimensionamento PNG + remoção EXIF) em `/uploads` | Disco ou Storage externo (`STORAGE_MODE`) |
| **Qualidade & Testes** | `vitest`, `supertest`, `tsc --noEmit` | Testes unitários (fakes) + integração real (Postgres + Mongo) |

---

## 2. Divisão dos Bancos de Dados

### 2.1. PostgreSQL (`src/infra/postgres/`)
Armazena dados relacionais e transacionais com chaves estrangeiras e `ON DELETE CASCADE`:
- **`usuarios`**: `id`, `email`, `nome`, `iniciais`, `foco`, `bio`, `url_avatar`, `tema_avatar`, `senha_hash`, `pergunta_secreta`, `resposta_secreta_hash`, `fuso_horario`, `aceitou_termos_em`, `versao_termos`, `criado_em`, `atualizado_em`.
- **`preferencias_usuario`**: `usuario_id`, `notificar_lembretes`, `resumo_matinal`, `notificar_compostas`, `modo_nao_perturbe`, `antecedencia_minutos`, `som_notificacao`, `tela_inicial`, `inicio_semana`, `duracao_padrao`, `ocultar_calendario`, `expandir_subtarefas`, `cor_fundo`, `cor_destaque`.
- **`sessoes_usuario`**: `id`, `usuario_id`, `hash_refresh_token`, `manter_conectado`, `expira_em`, `revogada_em`, `criado_em`.
- **`tarefas`**: `id`, `usuario_id`, `data_agendada`, `horario`, `duracao`, `duracao_minutos`, `titulo`, `descricao`, `concluida`, `bloqueada`, `criado_em`, `atualizado_em`.
- **`subtarefas`**: `id`, `tarefa_id`, `titulo`, `concluida`, `posicao`.

### 2.2. MongoDB (`src/infra/mongo/`)
- **`notificacoes`**: notificações do centro de alertas (`_id`, `usuario_id`, `tipo`, `titulo`, `corpo`, `tarefa_id`, `lida`, `silenciada_dnd`, `criado_em`).
- **`logs_atividade`**: trilha de auditoria (`_id`, `usuario_id`, `acao`, `detalhes`, `criado_em`).

---

## 3. Estrutura de Pastas (`backend/`)

```text
backend/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── render.yaml
├── README.md
├── .env.example
├── src/
│   ├── servidor.ts
│   ├── aplicacao.ts
│   ├── nucleo/
│   ├── dominio/
│   ├── esquemas/
│   ├── servicos/
│   ├── infra/
│   └── api/
└── tests/
    ├── fakes.ts
    ├── unitario/
    └── integracao/
```

---

## 4. Endpoints REST

- **Saúde:** `GET /healthz`, `GET /readyz`
- **Autenticação:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password/question`, `POST /api/auth/forgot-password/reset`, `POST /api/auth/refresh`, `POST /api/auth/logout`
- **Agenda:** `GET /api/agenda/dia`, `GET /api/agenda/calendario`
- **Tarefas e Subtarefas:** `GET /api/tasks/manage`, `POST /api/tasks`, `GET /api/tasks/:tarefaId`, `PUT /api/tasks/:tarefaId`, `PATCH /api/tasks/:tarefaId/toggle`, `DELETE /api/tasks/:tarefaId`, `PATCH /api/tasks/:tarefaId/subtasks/:subtarefaId`
- **Perfil, Preferências e Conta:** `GET /api/profile`, `PATCH /api/profile`, `PATCH /api/profile/password`, `PATCH /api/profile/security-question`, `POST /api/profile/avatar`, `DELETE /api/profile/avatar`, `PATCH /api/preferences`, `GET /api/account/export`, `DELETE /api/account`
- **Notificações:** `GET /api/notifications`, `PATCH /api/notifications/:notificacaoId/read`, `POST /api/notifications/read-all`
