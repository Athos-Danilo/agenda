# Regras de Codificação do Projeto — **Tarefas** (`rules_spontaneous.md`)

Este guia define o estilo e os padrões práticos que devem ser seguidos tanto no **backend** (Python + FastAPI) quanto no **frontend** (React + Vite). Ele complementa `frontend.md` e `backend.md`: a arquitetura, o visual e as regras de negócio continuam os mesmos, mas **o código em si precisa seguir estas diretrizes**.

---

## 1. Idioma: Tudo em Português

- **Identificadores em português:** variáveis, funções, métodos, classes, componentes React, hooks customizados, schemas/DTOs, serviços, repositórios, pastas de domínio e testes devem ser nomeados em português natural e sem acentos/cedilha no código.
  - Backend (exemplos): `buscar_tarefas_do_dia`, `calcular_progresso`, `Usuario`, `Tarefa`, `Subtarefa`, `criar_tarefa`, `repositorio_tarefas`, `dados_entrada`, `usuario_logado`.
  - Frontend (exemplos): `CartaoTarefa`, `ListaSubtarefas`, `usarAgenda`, `aoSalvarTarefa`, `carregando`, `listaTarefas`, `prioridadeSelecionada`, `alternarCalendario`.
- **Mensagens, erros e testes:** sempre em português claro e direto (ex.: `"Digite um título para a tarefa"`, `test_deve_calcular_progresso_da_tarefa_composta`).
- **O que permanece em inglês (apenas o inevitável):** palavras reservadas da linguagem (`async`, `def`, `return`, `const`, `export`), APIs padrão da web/bibliotecas (`useState`, `useEffect`, `Depends`, `BaseModel`, `FastAPI`, `motion`, `toast`) e siglas universais (`id`, `email`, `url`, `jwt`, `oauth`, `dto`, `json`).
- **Acentuação:** evite acentos e `ç` em nomes de variáveis, funções, rotas e colunas (`titulo`, `descricao`, `concluida`, `configuracoes`), usando acentos apenas em strings visíveis para o usuário e comentários.

---

## 2. Código Simples, Explícito e Fácil de Ler

- **Clareza vale mais que código "espertinho":** se uma lógica puder ser escrita de forma compacta porém confusa (ternários aninhados, `reduce` complexo, *list comprehensions* de 3 níveis, metaprogramação) **versus** uma função um pouco maior, linear e óbvia usando `if`, `else` e `for`, **escolha sempre a versão simples e legível** — desde que não prejudique a performance nem quebre o comportamento do sistema.
- **Passo a passo natural:** escreva funções que dão para ler de cima para baixo sem ficar pulando por 6 helpers minúsculos sem necessidade. Use retornos antecipados (*early return*) para evitar muitos `if`s um dentro do outro.
- **SOLID sem exagero (*over-engineering*):**
  - Aplique SOLID de maneira prática, limpa e proporcional ao projeto (sem criar 10 camadas vazias que só repassam dados).
  - Separe bem o que é **rota HTTP**, o que é **regra de negócio (serviço)** e o que é **banco de dados (repositório)**.
  - Use interfaces (`Protocol` / classes abstratas) onde realmente há troca de implementação — como provedor de autenticação (`dev` vs `google`), repositórios (Postgres/Mongo vs *Fakes* em memória nos testes) e armazenamento de foto (local vs nuvem).

---

## 3. Estilo Natural e Humano (Nível 5º Período de Computação)

O código deve parecer escrito com capricho por um estudante de **5º período da faculdade** que domina bem Python, React, SQL/NoSQL, SOLID e testes, e não um template corporativo gerado automaticamente.

- **Comentários econômicos e humanos:**
  - Não faça blocos gigantes de cabeçalho decorativo (`# ================`) em todo arquivo.
  - Não comente o que o código já diz sozinho (`# Cria a tarefa`, `// Atualiza o estado`).
  - Comente **só o que precisa de contexto**, de forma curta e natural:
    - `# blocos reservados nao entram na conta do progresso do dia`
    - `# quando conclui a tarefa pai, marca todas as etapas dela como concluidas`
    - `// evita erro se o localStorage estiver bloqueado`
- **Docstrings só onde agregam valor:** em classes/protocolos principais ou regras menos óbvias, curtas e em 1 ou 2 linhas — não escreva documentação formal gigante em toda função simples.
- **Sem poluição visual no código:** nada de emojis em comentários, logs ou mensagens internas de erro.
- **Nomes cotidianos:** prefira nomes simples que um dev usaria no dia a dia (`usuario`, `tarefa`, `etapas`, `filtros`, `resposta`, `erro`) em vez de jargão excessivamente rebuscado (`aggregateRootOrchestratorPayloadDto`).
- **Tratamento direto de erros:** `if not tarefa: raise NaoEncontradoErro("Tarefa não encontrada")` — simples, consistente e fácil de rastrear.
nada de usar travessão em qualquer parte do código.

---

## 4. Padrão Prático para TDD (Desenvolvimento Guiado por Testes)

- **Ciclo:** antes de implementar uma regra de negócio ou rota nova no backend, escrever primeiro o teste em `tests/`, rodar para vê-lo falhar, implementar a solução simples até passar e só então limpar/refatorar o que ficou repetido.
- **Testes fáceis de entender:** siga uma estrutura clara dentro de cada teste (**Preparar -> Agir -> Verificar**), com nomes descritivos em português e dados realistas da própria agenda (ex.: `"Lançamento da versão 2.0"`, `"Almoço reservado"`), evitando fábricas/geradores mirabolantes de massa de teste.
- **Testes unitários rápidos:** teste os serviços com repositórios em memória (*fakes* simples com listas/dicionários Python) antes dos testes de integração com PostgreSQL e MongoDB reais.

---

## 5. Checklist Rápido Antes de Finalizar Cada Módulo

1. Dá para outra pessoa do 5º período abrir o arquivo e entender em 30 segundos o que ele faz?
2. Todas as funções, variáveis, tipos e componentes criados por nós estão em português?
3. Há algum trecho complicado demais que ficaria melhor em um `for` / `if` direto?
4. Há excesso de comentários óbvios ou formatação artificial? Se sim, enxugar.
5. As regras dos arquivos `backend.md` e `frontend.md` foram atendidas sem perda de desempenho ou qualidade?
