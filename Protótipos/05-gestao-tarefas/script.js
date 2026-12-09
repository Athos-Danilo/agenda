(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Usuário Conectado e Seed Compartilhada (Mesmos dados da 04-agenda)
     ------------------------------------------------------------------------ */
  let currentUser = {
    name: 'Ana Clara Ribeiro',
    email: 'ana.clara@gmail.com',
    initials: 'AC',
    focus: 'Trabalho e Projetos'
  };

  try {
    const rawUser = localStorage.getItem('tarefas_demo_user');
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed && parsed.name && parsed.email) {
        currentUser = {
          name: parsed.name,
          email: parsed.email,
          initials: parsed.initials || parsed.name.slice(0, 2).toUpperCase(),
          focus: parsed.focus || 'Pessoal e Rotina',
          avatarUrl: parsed.avatarUrl || ''
        };
      }
    }
  } catch {
    /* mantém usuário padrão */
  }

  const STORAGE_KEY = 'tarefas_demo_tasks_v1';
  const SELECTED_TASK_KEY = 'tarefas_selected_task';

  const DEFAULT_TASKS = {
    '2026-11-27': [
      {
        id: 't-27-1',
        time: '09:00',
        duration: '1h',
        title: 'Alinhamento semanal de produto',
        desc: 'Revisão das metas e prioridades da semana',
        priority: 'alta',
        done: true,
        blocked: false,
        subtasks: []
      },
      {
        id: 't-27-2',
        time: '14:30',
        duration: '2h',
        title: 'Apresentação de resultados',
        desc: 'Tarefa composta em 3 entregas sequenciais',
        priority: 'urgente',
        done: false,
        blocked: false,
        subtasks: [
          { id: 's-27-1', title: 'Consolidar indicadores de novembro', done: true },
          { id: 's-27-2', title: 'Revisar resumo executivo', done: true },
          { id: 's-27-3', title: 'Enviar material para equipe', done: false }
        ]
      }
    ],
    '2026-11-28': [
      {
        id: 't-28-1',
        time: '10:00',
        duration: '45min',
        title: 'Organizar pendências do mês',
        desc: 'Classificar tarefas por prioridade e prazo',
        priority: 'media',
        done: true,
        blocked: false,
        subtasks: []
      },
      {
        id: 't-28-2',
        time: '16:00',
        duration: '1h 30m',
        title: 'Planejamento financeiro mensal',
        desc: 'Fechamento de faturas e metas',
        priority: 'alta',
        done: false,
        blocked: false,
        subtasks: [
          { id: 's-28-1', title: 'Conferir despesas fixas', done: true },
          { id: 's-28-2', title: 'Atualizar reserva mensal', done: false }
        ]
      }
    ],
    '2026-11-29': [
      {
        id: 't-29-1',
        time: '08:30',
        duration: '1h',
        title: 'Revisão matinal da agenda',
        desc: 'Confirmar prioridades e horários do domingo',
        priority: 'media',
        done: true,
        blocked: false,
        subtasks: []
      },
      {
        id: 't-29-2',
        time: '10:00',
        duration: '2h',
        title: 'Lançamento da versão 2.0',
        desc: 'Entrega composta por 3 etapas conectadas',
        priority: 'urgente',
        done: false,
        blocked: false,
        subtasks: [
          { id: 's-29-1', title: 'Validar login e cadastro com Google', done: true },
          { id: 's-29-2', title: 'Testar layout responsivo no celular', done: true },
          { id: 's-29-3', title: 'Publicar notas da versão', done: false }
        ]
      },
      {
        id: 't-29-3',
        time: '12:00',
        duration: '1h 30m',
        title: 'Horário reservado para almoço e descanso',
        desc: 'Bloco protegido sem agendamentos',
        priority: 'baixa',
        done: false,
        blocked: true,
        subtasks: []
      },
      {
        id: 't-29-4',
        time: '14:30',
        duration: '1h 30m',
        title: 'Estruturar módulo de tarefas compostas',
        desc: 'Hierarquia de subtarefas e cálculo automático de progresso',
        priority: 'alta',
        done: false,
        blocked: false,
        subtasks: [
          { id: 's-29-4', title: 'Definir modelo de árvore de tarefas', done: true },
          { id: 's-29-5', title: 'Integrar barra de progresso na linha do tempo', done: false }
        ]
      },
      {
        id: 't-29-5',
        time: '17:30',
        duration: '45min',
        title: 'Leitura e revisão leve da semana',
        desc: 'Preparar prioridades para segunda-feira',
        priority: 'baixa',
        done: false,
        blocked: false,
        subtasks: []
      }
    ],
    '2026-11-30': [
      {
        id: 't-30-1',
        time: '09:00',
        duration: '1h 15m',
        title: 'Abertura da semana de dezembro',
        desc: 'Distribuir entregas críticas por prioridade',
        priority: 'urgente',
        done: false,
        blocked: false,
        subtasks: [
          { id: 's-30-1', title: 'Revisar tarefas urgentes', done: false },
          { id: 's-30-2', title: 'Reservar blocos de foco na agenda', done: false }
        ]
      },
      {
        id: 't-30-2',
        time: '15:00',
        duration: '1h',
        title: 'Reunião de acompanhamento',
        desc: 'Alinhar calendário com parceiros',
        priority: 'media',
        done: false,
        blocked: false,
        subtasks: []
      }
    ]
  };

  function loadTasksMap() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      /* fallback padrão */
    }
    const copy = JSON.parse(JSON.stringify(DEFAULT_TASKS));
    saveTasksMap(copy);
    return copy;
  }

  function saveTasksMap(map) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
      /* ignora erro de armazenamento */
    }
  }

  let tasksByDate = loadTasksMap();

  /* ------------------------------------------------------------------------
     Estado da Tela e Filtros
     ------------------------------------------------------------------------ */
  const PRIO_WEIGHT = { urgente: 4, alta: 3, media: 2, baixa: 1 };
  const PRIO_LABELS = {
    urgente: 'Urgente',
    alta: 'Alta',
    media: 'Média',
    baixa: 'Baixa'
  };
  const MONTHS_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  const state = {
    viewMode: 'list',
    kpiFilter: 'all',
    search: '',
    prioFilter: 'all',
    statusFilter: 'all',
    sortBy: 'date',
    onlyComposite: false
  };

  /* Referências DOM */
  const desktopUserInitials = document.getElementById('desktopUserInitials');
  const desktopUserName = document.getElementById('desktopUserName');
  const mobileUserInitials = document.getElementById('mobileUserInitials');
  const desktopAccountBtn = document.getElementById('desktopAccountBtn');
  const mobileUserBtn = document.getElementById('mobileUserBtn');
  const mobileAccountNavBtn = document.getElementById('mobileAccountNavBtn');
  const sidebarHelpBtn = document.getElementById('sidebarHelpBtn');

  const viewTabs = document.querySelectorAll('[data-view-mode]');
  const kpiCards = document.querySelectorAll('[data-kpi-filter]');
  const kpiTotalEl = document.getElementById('kpiTotal');
  const kpiHighEl = document.getElementById('kpiHigh');
  const kpiCompositeEl = document.getElementById('kpiComposite');
  const kpiDoneEl = document.getElementById('kpiDone');

  const manageSearchInput = document.getElementById('manageSearchInput');
  const prioChips = document.querySelectorAll('[data-prio-filter]');
  const statusSelect = document.getElementById('statusSelect');
  const sortSelect = document.getElementById('sortSelect');
  const onlyCompositeCheck = document.getElementById('onlyCompositeCheck');
  const resultsContainer = document.getElementById('resultsContainer');

  const infoSheet = document.getElementById('infoSheet');
  const closeInfoSheetBtn = document.getElementById('closeInfoSheetBtn');
  const infoSheetKicker = document.getElementById('infoSheetKicker');
  const infoSheetTitle = document.getElementById('infoSheetTitle');
  const infoSheetBody = document.getElementById('infoSheetBody');
  const infoSheetActions = document.getElementById('infoSheetActions');

  /* Aplicar usuário */
  [desktopUserInitials, mobileUserInitials].forEach((el) => {
    if (!el) return;
    if (currentUser.avatarUrl) {
      el.innerHTML = `<img src="${escapeHtml(currentUser.avatarUrl)}" alt="${escapeHtml(currentUser.name)}" />`;
    } else {
      el.textContent = currentUser.initials;
    }
  });
  if (desktopUserName) desktopUserName.textContent = currentUser.name;

  /* Ler parâmetros iniciais da URL */
  function readUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const filterParam = params.get('filter');
    const viewParam = params.get('view');
    const prioParam = params.get('prio');

    if (filterParam === 'prioridades') {
      state.sortBy = 'priority';
      sortSelect.value = 'priority';
      state.viewMode = 'board';
    }
    if (viewParam === 'board' || viewParam === 'list') {
      state.viewMode = viewParam;
    }
    if (prioParam && PRIO_WEIGHT[prioParam]) {
      state.prioFilter = prioParam;
    }
  }

  /* Helpers */
  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDateBadge(isoDate) {
    if (isoDate === '2026-11-29') return 'Hoje, 29 Nov';
    if (isoDate === '2026-11-28') return 'Ontem, 28 Nov';
    if (isoDate === '2026-11-30') return 'Amanhã, 30 Nov';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    return `${String(d).padStart(2, '0')} ${MONTHS_SHORT[m - 1] || ''} ${y}`;
  }

  function flattenTasks() {
    const all = [];
    Object.keys(tasksByDate).forEach((dateKey) => {
      const list = Array.isArray(tasksByDate[dateKey]) ? tasksByDate[dateKey] : [];
      list.forEach((task) => {
        all.push({ date: dateKey, task });
      });
    });
    return all;
  }

  function selectTaskForNavigation(date, id) {
    try {
      localStorage.setItem(SELECTED_TASK_KEY, JSON.stringify({ date, id }));
    } catch {
      /* ignora */
    }
  }

  function toggleTaskDone(date, taskId) {
    const list = tasksByDate[date] || [];
    const target = list.find((item) => item.id === taskId);
    if (!target) return;
    target.done = !target.done;
    saveTasksMap(tasksByDate);
    render();
  }

  function deleteTask(date, taskId) {
    const list = tasksByDate[date] || [];
    tasksByDate[date] = list.filter((item) => item.id !== taskId);
    if (tasksByDate[date].length === 0) {
      delete tasksByDate[date];
    }
    saveTasksMap(tasksByDate);
    render();
  }

  /* ------------------------------------------------------------------------
     Atualizar KPIs e Aplicar Filtros
     ------------------------------------------------------------------------ */
  function updateKpis(allItems) {
    const active = allItems.filter(({ task }) => !task.done);
    const high = allItems.filter(({ task }) => !task.done && (task.priority === 'urgente' || task.priority === 'alta'));
    const composite = allItems.filter(({ task }) => Array.isArray(task.subtasks) && task.subtasks.length > 0);
    const done = allItems.filter(({ task }) => Boolean(task.done));

    kpiTotalEl.textContent = String(active.length);
    kpiHighEl.textContent = String(high.length);
    kpiCompositeEl.textContent = String(composite.length);
    kpiDoneEl.textContent = String(done.length);
  }

  function getFilteredItems(allItems) {
    const q = state.search.trim().toLowerCase();

    const filtered = allItems.filter(({ date, task }) => {
      const isComposite = Array.isArray(task.subtasks) && task.subtasks.length > 0;

      if (state.kpiFilter === 'all' && task.done && state.statusFilter === 'all') {
        /* mantém visível por padrão quando clicado em todas, ou se statusFilter=all deixa todas */
      }
      if (state.kpiFilter === 'high') {
        if (task.done || (task.priority !== 'urgente' && task.priority !== 'alta')) return false;
      } else if (state.kpiFilter === 'composite') {
        if (!isComposite) return false;
      } else if (state.kpiFilter === 'done') {
        if (!task.done) return false;
      }

      if (state.prioFilter !== 'all' && task.priority !== state.prioFilter) return false;
      if (state.statusFilter === 'pending' && task.done) return false;
      if (state.statusFilter === 'done' && !task.done) return false;
      if (state.onlyComposite && !isComposite) return false;

      if (q) {
        const subText = isComposite ? task.subtasks.map((s) => s.title).join(' ').toLowerCase() : '';
        const haystack = `${task.title} ${task.desc || ''} ${date} ${subText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    filtered.sort((a, b) => {
      if (state.sortBy === 'priority') {
        const diffP = (PRIO_WEIGHT[b.task.priority] || 0) - (PRIO_WEIGHT[a.task.priority] || 0);
        if (diffP !== 0) return diffP;
      }
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.task.time || '').localeCompare(b.task.time || '');
    });

    return filtered;
  }

  /* ------------------------------------------------------------------------
     Renderização
     ------------------------------------------------------------------------ */
  function renderViewTabs() {
    viewTabs.forEach((tab) => {
      const active = tab.dataset.viewMode === state.viewMode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    kpiCards.forEach((card) => {
      card.classList.toggle('is-active', card.dataset.kpiFilter === state.kpiFilter);
    });

    prioChips.forEach((chip) => {
      chip.classList.toggle('is-selected', chip.dataset.prioFilter === state.prioFilter);
    });
  }

  function renderEmptyState() {
    resultsContainer.innerHTML = `
      <div class="empty-state-card">
        <h3 class="empty-state-title font-outfit fw-600">Nenhuma tarefa encontrada com os filtros atuais</h3>
        <p class="empty-state-sub font-agrave">Ajuste os filtros acima ou crie uma nova tarefa com prioridade e subtarefas.</p>
        <div class="empty-state-actions">
          <button type="button" class="pill-btn pill-btn-soft" id="resetFiltersBtn">Limpar filtros</button>
          <a href="../06-cadastro-tarefa/index.html" class="pill-btn pill-btn-primary">+ Nova Tarefa</a>
        </div>
      </div>
    `;

    const resetBtn = document.getElementById('resetFiltersBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.kpiFilter = 'all';
        state.search = '';
        state.prioFilter = 'all';
        state.statusFilter = 'all';
        state.onlyComposite = false;
        manageSearchInput.value = '';
        statusSelect.value = 'all';
        onlyCompositeCheck.checked = false;
        render();
      });
    }
  }

  function renderListView(items) {
    const meta = document.createElement('div');
    meta.className = 'results-meta';
    meta.innerHTML = `
      <span>Exibindo <strong>${items.length}</strong> ${items.length === 1 ? 'tarefa' : 'tarefas'}</span>
      <span>Ordenação: ${state.sortBy === 'priority' ? 'Maior prioridade' : 'Data e hora'}</span>
    `;
    resultsContainer.appendChild(meta);

    const listEl = document.createElement('div');
    listEl.className = 'tasks-list';

    items.forEach(({ date, task }) => {
      const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
      const isComposite = subtasks.length > 0;
      const doneCount = subtasks.filter((s) => s.done).length;
      const percent = isComposite ? Math.round((doneCount / subtasks.length) * 100) : 0;

      const card = document.createElement('article');
      card.className = `manage-card${task.done ? ' is-done' : ''}${isComposite ? ' is-composite' : ''}`;

      const editUrl = `../06-cadastro-tarefa/index.html?date=${encodeURIComponent(date)}&id=${encodeURIComponent(task.id)}`;
      const detailsUrl = `../07-detalhes-tarefa/index.html?date=${encodeURIComponent(date)}&id=${encodeURIComponent(task.id)}`;

      const prioHtml = task.blocked
        ? '<span class="prio-pill prio-pill--blocked">RESERVADO</span>'
        : `<span class="prio-pill prio-pill--${escapeHtml(task.priority)}">${escapeHtml(PRIO_LABELS[task.priority] || 'Média')}</span>`;

      const subBarHtml = isComposite
        ? `
          <div class="manage-sub-bar-wrap">
            <div class="manage-sub-track" aria-hidden="true">
              <div class="manage-sub-fill" style="width: ${percent}%"></div>
            </div>
            <span class="manage-sub-text">${doneCount}/${subtasks.length} etapas (${percent}%)</span>
          </div>
        `
        : '';

      card.innerHTML = `
        <button type="button" class="task-check-btn${task.done ? ' is-checked' : ''}" aria-label="Marcar tarefa como concluída">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12.5L10 17.5L19 7.5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <div class="manage-card-main">
          <div class="manage-card-top">
            <span class="date-pill">${escapeHtml(formatDateBadge(date))}</span>
            <span class="time-pill">${escapeHtml(task.time || '09:00')} | ${escapeHtml(task.duration || '1h')}</span>
            ${prioHtml}
            ${isComposite ? '<span class="composite-tag">Composta</span>' : ''}
          </div>
          <h3 class="manage-card-title font-outfit">${escapeHtml(task.title)}</h3>
          ${task.desc ? `<p class="manage-card-desc font-agrave is-italic">${escapeHtml(task.desc)}</p>` : ''}
          ${subBarHtml}
        </div>

        <div class="manage-card-actions">
          ${isComposite
            ? `<a href="${detailsUrl}" class="action-link-btn is-accent" data-nav-task="details">Ver árvore</a>`
            : `<a href="${detailsUrl}" class="action-link-btn" data-nav-task="details">Detalhes</a>`
          }
          <a href="${editUrl}" class="action-link-btn" data-nav-task="edit">Editar</a>
          <button type="button" class="action-link-btn is-danger" data-delete-task>Excluir</button>
        </div>
      `;

      card.querySelector('.task-check-btn').addEventListener('click', () => {
        toggleTaskDone(date, task.id);
      });

      card.querySelectorAll('[data-nav-task]').forEach((link) => {
        link.addEventListener('click', () => {
          selectTaskForNavigation(date, task.id);
        });
      });

      card.querySelector('[data-delete-task]').addEventListener('click', () => {
        deleteTask(date, task.id);
      });

      listEl.appendChild(card);
    });

    resultsContainer.appendChild(listEl);
  }

  function renderBoardView(items) {
    const meta = document.createElement('div');
    meta.className = 'results-meta';
    meta.innerHTML = `
      <span>Quadro distribuído por 4 níveis de prioridade</span>
      <span>${items.length} ${items.length === 1 ? 'tarefa exibida' : 'tarefas exibidas'}</span>
    `;
    resultsContainer.appendChild(meta);

    const board = document.createElement('div');
    board.className = 'priority-board';

    const columns = [
      { key: 'urgente', label: 'Urgente' },
      { key: 'alta', label: 'Alta' },
      { key: 'media', label: 'Média' },
      { key: 'baixa', label: 'Baixa' }
    ];

    columns.forEach((col) => {
      const colItems = items.filter(({ task }) => (task.priority || 'media') === col.key);

      const colEl = document.createElement('section');
      colEl.className = 'board-col';
      colEl.innerHTML = `
        <div class="board-col-head">
          <span class="prio-pill prio-pill--${col.key}">${col.label}</span>
          <span class="board-col-count">${colItems.length}</span>
        </div>
        <div class="board-col-list"></div>
      `;

      const listEl = colEl.querySelector('.board-col-list');

      if (colItems.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'board-empty font-agrave is-italic';
        empty.textContent = 'Sem tarefas neste nível.';
        listEl.appendChild(empty);
      } else {
        colItems.forEach(({ date, task }) => {
          const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
          const isComposite = subtasks.length > 0;
          const doneCount = subtasks.filter((s) => s.done).length;

          const card = document.createElement('article');
          card.className = `board-card${task.done ? ' is-done' : ''}${isComposite ? ' is-composite' : ''}`;

          const editUrl = `../06-cadastro-tarefa/index.html?date=${encodeURIComponent(date)}&id=${encodeURIComponent(task.id)}`;
          const detailsUrl = `../07-detalhes-tarefa/index.html?date=${encodeURIComponent(date)}&id=${encodeURIComponent(task.id)}`;

          card.innerHTML = `
            <div class="board-card-top">
              <span class="date-pill">${escapeHtml(formatDateBadge(date))}</span>
              <button type="button" class="task-check-btn${task.done ? ' is-checked' : ''}" aria-label="Alternar conclusão">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12.5L10 17.5L19 7.5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </div>
            <h4 class="board-card-title font-outfit">${escapeHtml(task.title)}</h4>
            <div class="board-card-footer">
              <span class="time-pill">${isComposite ? `${doneCount}/${subtasks.length} etapas` : escapeHtml(task.time || '09:00')}</span>
              <div class="board-mini-links">
                <a href="${detailsUrl}" class="board-mini-link" data-nav-task="details">${isComposite ? 'Árvore' : 'Abrir'}</a>
                <a href="${editUrl}" class="board-mini-link is-muted" data-nav-task="edit">Editar</a>
              </div>
            </div>
          `;

          card.querySelector('.task-check-btn').addEventListener('click', () => {
            toggleTaskDone(date, task.id);
          });

          card.querySelectorAll('[data-nav-task]').forEach((link) => {
            link.addEventListener('click', () => {
              selectTaskForNavigation(date, task.id);
            });
          });

          listEl.appendChild(card);
        });
      }

      board.appendChild(colEl);
    });

    resultsContainer.appendChild(board);
  }

  function render() {
    const allItems = flattenTasks();
    updateKpis(allItems);
    renderViewTabs();

    const filtered = getFilteredItems(allItems);
    resultsContainer.innerHTML = '';

    if (filtered.length === 0 && state.viewMode === 'list') {
      renderEmptyState();
      return;
    }

    if (state.viewMode === 'board') {
      renderBoardView(filtered);
    } else {
      renderListView(filtered);
    }
  }

  /* ------------------------------------------------------------------------
     Sheet de Conta / Ajuda
     ------------------------------------------------------------------------ */
  function openSheet(kicker, title, bodyHtml, actionsHtml) {
    infoSheetKicker.textContent = kicker;
    infoSheetTitle.textContent = title;
    infoSheetBody.innerHTML = bodyHtml;
    infoSheetActions.innerHTML = actionsHtml || '';
    infoSheet.hidden = false;
    infoSheet.setAttribute('aria-hidden', 'false');
  }

  function closeSheet() {
    infoSheet.hidden = true;
    infoSheet.setAttribute('aria-hidden', 'true');
  }

  function openAccountSheet() {
    openSheet(
      'CONTA CONECTADA VIA GOOGLE',
      currentUser.name,
      `
        <p><strong>E-mail:</strong> ${escapeHtml(currentUser.email)}</p>
        <p><strong>Foco atual:</strong> ${escapeHtml(currentUser.focus)}</p>
        <p class="is-italic">Todas as tarefas editadas, concluídas ou compostas são sincronizadas entre Agenda, Gestão, Cadastro e Detalhes.</p>
      `,
      `
        <a href="../02-login/index.html" class="pill-btn pill-btn-soft">Trocar conta Google</a>
        <a href="../08-configuracoes-perfil/index.html" class="pill-btn pill-btn-primary">Configurações de Perfil</a>
      `
    );
  }

  function openHelpSheet() {
    openSheet(
      'GUIA RÁPIDO',
      'Como usar a Gestão de Tarefas',
      `
        <p>Use os cartões superiores para filtrar rapidamente por tarefas ativas, urgentes e altas, compostas ou concluídas.</p>
        <p>Alterne entre <strong>Lista</strong> e <strong>Por Prioridade</strong> para organizar o fluxo semanal e clique em <strong>Ver árvore</strong> para abrir subtarefas detalhadas.</p>
      `,
      `<button type="button" class="pill-btn pill-btn-primary" id="sheetHelpOkBtn">Entendi</button>`
    );
    const okBtn = document.getElementById('sheetHelpOkBtn');
    if (okBtn) okBtn.addEventListener('click', closeSheet);
  }

  /* Eventos */
  viewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.viewMode = tab.dataset.viewMode;
      render();
    });
  });

  kpiCards.forEach((card) => {
    card.addEventListener('click', () => {
      state.kpiFilter = card.dataset.kpiFilter;
      if (state.kpiFilter === 'done') {
        state.statusFilter = 'all';
        statusSelect.value = 'all';
      }
      render();
    });
  });

  prioChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      state.prioFilter = chip.dataset.prioFilter;
      render();
    });
  });

  manageSearchInput.addEventListener('input', () => {
    state.search = manageSearchInput.value;
    render();
  });

  statusSelect.addEventListener('change', () => {
    state.statusFilter = statusSelect.value;
    render();
  });

  sortSelect.addEventListener('change', () => {
    state.sortBy = sortSelect.value;
    render();
  });

  onlyCompositeCheck.addEventListener('change', () => {
    state.onlyComposite = onlyCompositeCheck.checked;
    render();
  });

  [desktopAccountBtn, mobileUserBtn, mobileAccountNavBtn].forEach((btn) => {
    if (btn) btn.addEventListener('click', openAccountSheet);
  });

  if (sidebarHelpBtn) {
    sidebarHelpBtn.addEventListener('click', openHelpSheet);
  }

  if (closeInfoSheetBtn) {
    closeInfoSheetBtn.addEventListener('click', closeSheet);
  }

  infoSheet.addEventListener('click', (e) => {
    if (e.target === infoSheet) closeSheet();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !infoSheet.hidden) closeSheet();
  });

  /* Inicialização */
  readUrlParams();
  render();
})();
