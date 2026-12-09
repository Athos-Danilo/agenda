# Backend do Tarefas (Node.js + Express + TypeScript + PostgreSQL + MongoDB)

API desenvolvida em Node.js com Express e TypeScript seguindo arquitetura em camadas, princípios **SOLID**, **TDD** e codificação em português conforme `rules_spontaneous.md`.

## 1. Configuração Local

1. Copie `.env.example` para `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Instale as dependências:
   ```powershell
   npm install
   ```
3. No `.env`, ajuste `DATABASE_URL` e `DIRECT_DATABASE_URL` com seu usuário/senha do PostgreSQL local e crie o banco `tarefas_db`.
4. O MongoDB local deve estar ativo em `mongodb://127.0.0.1:27017` (ou ajuste `MONGODB_URI`).
5. Aplique a estrutura inicial no PostgreSQL (também verificada automaticamente ao iniciar o servidor):
   ```powershell
   npm run db:migrar
   ```

## 2. Executar em Desenvolvimento

```powershell
npm run dev
```

- API local: `http://127.0.0.1:8000`
- Saúde do serviço: `http://127.0.0.1:8000/healthz` e `http://127.0.0.1:8000/readyz`

## 3. Executar Testes, Tipagem e Build

```powershell
npm test
npm run typecheck
npm run build
```

## 4. Autenticação Local e Recuperação de Senha

- O cadastro, login, alteração de e-mail/senha/pergunta secreta e recuperação de senha por pergunta secreta funcionam de forma independente no backend (`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password/question`, `POST /api/auth/forgot-password/reset`, `PATCH /api/profile/password`, `PATCH /api/profile/security-question`).

## 5. Build e Deploy em Produção

- **PostgreSQL (Neon):** aponte `DATABASE_URL` e `DIRECT_DATABASE_URL` com `?sslmode=require`.
- **MongoDB Atlas:** atualize `MONGODB_URI` com a URI `mongodb+srv://...` e libere os IPs no Network Access do Atlas.
- **Render:** utilize o arquivo `render.yaml` (`npm install && npm run build`, `npm run db:migrar` e `npm start`).
