(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Usuário Conectado e Seed Compartilhada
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
    /* mantém fallback padrão */
  }

  const STORAGE_KEY = 'tarefas_demo_tasks_v1';
  const SELECTED_TASK_KEY = 'tarefas_selected_task';
  const SELECTOR_HIDDEN_KEY = 'tarefas_selector_hidden';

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
          { id: 's-27-1', title: 'Consolidar indicadores de novembro', done: true, priority: 'alta' },
          { id: 's-27-2', title: 'Revisar resumo executivo', done: true, priority: 'media' },
          { id: 's-27-3', title: 'Enviar material para equipe', done: false, priority: 'urgente' }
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
          { id: 's-28-1', title: 'Conferir despesas fixas', done: true, priority: 'alta' },
          { id: 's-28-2', title: 'Atualizar reserva mensal', done: false, priority: 'media' }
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
          { id: 's-29-1', title: 'Validar login e cadastro com Google', done: true, priority: 'urgente' },
          { id: 's-29-2', title: 'Testar layout responsivo no celular', done: true, priority: 'alta' },
          { id: 's-29-3', title: 'Publicar notas da versão', done: false, priority: 'media' }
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
          { id: 's-29-4', title: 'Definir modelo de árvore de tarefas', done: true, priority: 'alta' },
          { id: 's-29-5', title: 'Integrar barra de progresso na linha do tempo', done: false, priority: 'urgente' }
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
          { id: 's-30-1', title: 'Revisar tarefas urgentes', done: false, priority: 'urgente' },
          { id: 's-30-2', title: 'Reservar blocos de foco na agenda', done: false, priority: 'alta' }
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
      /* ignora */
    }
  }

  let tasksByDate = loadTasksMap();

  /* ------------------------------------------------------------------------
     Constantes e Referências DOM
     ------------------------------------------------------------------------ */
  const PRIO_ORDER = ['baixa', 'media', 'alta', 'urgente'];
  const PRIO_LABELS = {
    baixa: 'Baixa',
    media: 'Média',
    alta: 'Alta',
    urgente: 'Urgente'
  };
  const MONTHS_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const WEEKDAYS_FULL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

  const appShell = document.getElementById('appShell');
  const hideSelectorBtn = document.getElementById('hideSelectorBtn');
  const showSelectorBtn = document.getElementById('showSelectorBtn');
  const selectorSearchInput = document.getElementById('selectorSearchInput');
  const selectorList = document.getElementById('selectorList');
  const mobileCompositeStrip = document.getElementById('mobileCompositeStrip');

  const treeDateKicker = document.getElementById('treeDateKicker');
  const treeMetaSub = document.getElementById('treeMetaSub');
  const openInAgendaLink = document.getElementById('openInAgendaLink');
  const editRootTaskLink = document.getElementById('editRootTaskLink');
  const treeContentContainer = document.getElementById('treeContentContainer');

  const desktopUserInitials = document.getElementById('desktopUserInitials');
  const desktopUserName = document.getElementById('desktopUserName');
  const mobileUserInitials = document.getElementById('mobileUserInitials');
  const desktopAccountBtn = document.getElementById('desktopAccountBtn');
  const mobileUserBtn = document.getElementById('mobileUserBtn');
  const mobileAccountNavBtn = document.getElementById('mobileAccountNavBtn');
  const sidebarHelpBtn = document.getElementById('sidebarHelpBtn');

  const infoSheet = document.getElementById('infoSheet');
  const closeInfoSheetBtn = document.getElementById('closeInfoSheetBtn');
  const infoSheetKicker = document.getElementById('infoSheetKicker');
  const infoSheetTitle = document.getElementById('infoSheetTitle');
  const infoSheetBody = document.getElementById('infoSheetBody');
  const infoSheetActions = document.getElementById('infoSheetActions');

  [desktopUserInitials, mobileUserInitials].forEach((el) => {
    if (!el) return;
    if (currentUser.avatarUrl) {
      el.innerHTML = `<img src="${escapeHtml(currentUser.avatarUrl)}" alt="${escapeHtml(currentUser.name)}" />`;
    } else {
      el.textContent = currentUser.initials;
    }
  });
  if (desktopUserName) desktopUserName.textContent = currentUser.name;

  let activeSelection = null; // { date, id }
  let selectorFilter = '';

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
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

  function formatDateHeading(isoDate) {
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    const dt = new Date(y, m - 1, d);
    const weekday = WEEKDAYS_FULL[dt.getDay()] || '';
    const prefix = isoDate === '2026-11-29' ? 'HOJE | ' : '';
    return `${prefix}${weekday.toUpperCase()}, ${String(d).padStart(2, '0')} ${(MONTHS_SHORT[m - 1] || '').toUpperCase()} ${y}`;
  }

  function flattenAllTasks() {
    const items = [];
    Object.keys(tasksByDate)
      .sort()
      .forEach((dateKey) => {
        (tasksByDate[dateKey] || []).forEach((task) => {
          items.push({ date: dateKey, task });
        });
      });
    return items;
  }

  function findTaskByRef(date, id) {
    if (!date || !id || !Array.isArray(tasksByDate[date])) return null;
    const task = tasksByDate[date].find((t) => t.id === id);
    return task ? { date, task } : null;
  }

  function resolveInitialSelection() {
    const params = new URLSearchParams(window.location.search);
    const pDate = params.get('date');
    const pId = params.get('id');
    if (pDate && pId) {
      const found = findTaskByRef(pDate, pId);
      if (found) return { date: pDate, id: pId };
    }

    try {
      const saved = JSON.parse(localStorage.getItem(SELECTED_TASK_KEY) || 'null');
      if (saved && saved.date && saved.id && findTaskByRef(saved.date, saved.id)) {
        return { date: saved.date, id: saved.id };
      }
    } catch {
      /* ignora */
    }

    const all = flattenAllTasks();
    const todayComposite = all.find(({ date, task }) => date === '2026-11-29' && Array.isArray(task.subtasks) && task.subtasks.length > 0);
    if (todayComposite) return { date: todayComposite.date, id: todayComposite.task.id };

    const anyComposite = all.find(({ task }) => Array.isArray(task.subtasks) && task.subtasks.length > 0);
    if (anyComposite) return { date: anyComposite.date, id: anyComposite.task.id };

    if (all.length > 0) return { date: all[0].date, id: all[0].task.id };
    return null;
  }

  function selectTask(date, id) {
    activeSelection = { date, id };
    try {
      localStorage.setItem(SELECTED_TASK_KEY, JSON.stringify(activeSelection));
    } catch {
      /* ignora */
    }
    render();
  }

  function setSelectorHidden(hidden) {
    appShell.classList.toggle('is-selector-hidden', Boolean(hidden));
    try {
      localStorage.setItem(SELECTOR_HIDDEN_KEY, hidden ? '1' : '0');
    } catch {
      /* ignora */
    }
  }

  /* ------------------------------------------------------------------------
     Renderização da Lista Seletora (Esquerda e Faixa Mobile)
     ------------------------------------------------------------------------ */
  function renderSelectors(allItems) {
    const q = selectorFilter.trim().toLowerCase();
    const filtered = allItems.filter(({ task }) => {
      if (!q) return true;
      return `${task.title} ${task.desc || ''}`.toLowerCase().includes(q);
    });

    const composites = filtered.filter(({ task }) => Array.isArray(task.subtasks) && task.subtasks.length > 0);
    const singles = filtered.filter(({ task }) => !Array.isArray(task.subtasks) || task.subtasks.length === 0);

    selectorList.innerHTML = '';

    const appendGroup = (label, list) => {
      if (list.length === 0) return;
      const lbl = document.createElement('div');
      lbl.className = 'selector-group-label';
      lbl.textContent = label;
      selectorList.appendChild(lbl);

      list.forEach(({ date, task }) => {
        const subs = Array.isArray(task.subtasks) ? task.subtasks : [];
        const doneCount = subs.filter((s) => s.done).length;
        const pct = subs.length > 0 ? Math.round((doneCount / subs.length) * 100) : task.done ? 100 : 0;
        const isSelected = activeSelection && activeSelection.date === date && activeSelection.id === task.id;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `selector-item${isSelected ? ' is-selected' : ''}`;
        btn.innerHTML = `
          <div class="selector-item-top">
            <span class="selector-item-date">${escapeHtml(formatDateBadge(date))}</span>
            <span class="prio-pill prio-pill--${escapeHtml(task.priority || 'media')}">${escapeHtml(PRIO_LABELS[task.priority] || 'Média')}</span>
          </div>
          <span class="selector-item-title font-outfit">${escapeHtml(task.title)}</span>
          <div class="selector-item-progress">
            <div class="mini-bar-track" aria-hidden="true">
              <div class="mini-bar-fill" style="width: ${pct}%"></div>
            </div>
            <span class="mini-bar-text">${subs.length > 0 ? `${doneCount}/${subs.length} (${pct}%)` : task.done ? 'Concluída' : 'Simples'}</span>
          </div>
        `;
        btn.addEventListener('click', () => selectTask(date, task.id));
        selectorList.appendChild(btn);
      });
    };

    appendGroup(`Compostas (${composites.length})`, composites);
    appendGroup(`Simples (${singles.length})`, singles);

    if (composites.length === 0 && singles.length === 0) {
      selectorList.innerHTML = `<div class="tree-empty-note font-agrave is-italic">Nenhuma tarefa encontrada.</div>`;
    }

    /* Faixa Mobile */
    mobileCompositeStrip.innerHTML = '';
    const mobilePool = composites.length > 0 ? composites : allItems;
    mobilePool.forEach(({ date, task }) => {
      const isSelected = activeSelection && activeSelection.date === date && activeSelection.id === task.id;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `mobile-strip-pill font-outfit${isSelected ? ' is-selected' : ''}`;
      chip.textContent = task.title;
      chip.addEventListener('click', () => selectTask(date, task.id));
      mobileCompositeStrip.appendChild(chip);
    });
  }

  /* ------------------------------------------------------------------------
     Renderização da Árvore Hierárquica da Tarefa Selecionada
     ------------------------------------------------------------------------ */
  function renderTree() {
    const found = activeSelection ? findTaskByRef(activeSelection.date, activeSelection.id) : null;

    if (!found) {
      treeDateKicker.textContent = 'SEM TAREFA SELECIONADA';
      treeMetaSub.textContent = 'Crie uma nova tarefa composta para iniciar';
      treeContentContainer.innerHTML = `
        <div class="tree-empty-note">
          Nenhuma tarefa disponível para visualização. <a href="../06-cadastro-tarefa/index.html?composite=1" style="color: var(--accent); font-weight: 600;">Criar nova tarefa composta</a>.
        </div>
      `;
      return;
    }

    const { date, task } = found;
    const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
    const doneCount = subtasks.filter((s) => s.done).length;
    const totalCount = subtasks.length;
    const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : task.done ? 100 : 0;

    treeDateKicker.textContent = formatDateHeading(date);
    treeMetaSub.textContent = totalCount > 0
      ? `Tarefa composta por ${totalCount} ${totalCount === 1 ? 'subtarefa' : 'subtarefas'}`
      : 'Tarefa simples (adicione etapas abaixo para compor)';

    openInAgendaLink.href = `../04-agenda/index.html?date=${encodeURIComponent(date)}`;
    editRootTaskLink.href = `../06-cadastro-tarefa/index.html?date=${encodeURIComponent(date)}&id=${encodeURIComponent(task.id)}`;

    const prioBadgeHtml = task.blocked
      ? '<span class="prio-pill prio-pill--blocked">RESERVADO</span>'
      : `<button type="button" class="prio-pill prio-pill--${escapeHtml(task.priority || 'media')}" id="cycleRootPrioBtn" title="Clique para alternar prioridade">${escapeHtml(PRIO_LABELS[task.priority] || 'Média')}</button>`;

    const allSubsDone = totalCount > 0 && doneCount === totalCount;

    const branchesHtml = totalCount > 0
      ? `
        <div class="tree-branches" id="treeBranchesList">
          ${subtasks
            .map((sub, idx) => {
              const sPrio = sub.priority || 'media';
              return `
                <article class="tree-node-row${sub.done ? ' is-done' : ''}" data-sub-idx="${idx}">
                  <button type="button" class="node-check-btn${sub.done ? ' is-checked' : ''}" data-toggle-sub="${idx}" aria-label="Alternar conclusão da etapa ${idx + 1}">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 12.5L10 17.5L19 7.5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </button>

                  <div class="node-content">
                    <span class="node-step-code">Etapa ${String(idx + 1).padStart(2, '0')} | ${sub.done ? 'Concluída' : 'Pendente'}</span>
                    <h4 class="node-title font-outfit">${escapeHtml(sub.title)}</h4>
                  </div>

                  <div class="node-actions">
                    <button type="button" class="sub-prio-btn sub-prio-btn--${escapeHtml(sPrio)}" data-cycle-sub-prio="${idx}" title="Trocar prioridade da etapa">
                      ${escapeHtml(PRIO_LABELS[sPrio] || 'Média')}
                    </button>
                    <button type="button" class="icon-mini-btn" data-up-sub="${idx}" aria-label="Mover para cima" ${idx === 0 ? 'disabled' : ''}>↑</button>
                    <button type="button" class="icon-mini-btn" data-down-sub="${idx}" aria-label="Mover para baixo" ${idx === totalCount - 1 ? 'disabled' : ''}>↓</button>
                    <button type="button" class="icon-mini-btn" data-remove-sub="${idx}" aria-label="Remover etapa">✕</button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      : `
        <div class="tree-empty-note font-agrave is-italic">
          Esta tarefa ainda não possui subtarefas conectadas. Adicione etapas abaixo ou vincule outra tarefa existente para transformá-la em uma árvore composta.
        </div>
      `;

    treeContentContainer.innerHTML = `
      <section class="root-task-card${task.done ? ' is-done' : ''}">
        <div class="root-task-top">
          <div class="root-title-wrap">
            <button type="button" class="root-check-btn${task.done ? ' is-checked' : ''}" id="toggleRootDoneBtn" aria-label="Alternar conclusão da tarefa principal">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12.5L10 17.5L19 7.5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>

            <div>
              <h1 class="root-task-title font-outfit fw-600">${escapeHtml(task.title)}</h1>
              ${task.desc ? `<p class="root-task-desc font-agrave is-italic">${escapeHtml(task.desc)}</p>` : ''}
            </div>
          </div>

          <div class="root-badges">
            <span class="time-pill">${escapeHtml(task.time || '09:00')} | ${escapeHtml(task.duration || '1h')}</span>
            ${prioBadgeHtml}
          </div>
        </div>

        <div class="progress-summary-box">
          <div class="progress-summary-head">
            <span class="progress-summary-label">
              ${totalCount > 0 ? `Progresso automático da árvore: ${doneCount} de ${totalCount} etapas concluídas` : `Status da tarefa simples`}
            </span>
            <strong class="progress-percent-badge font-bogle">${percent}%</strong>
          </div>
          <div class="progress-bar-track" aria-label="Progresso em ${percent}%">
            <div class="progress-bar-fill" style="width: ${percent}%"></div>
          </div>

          <div class="root-quick-controls">
            <span class="root-control-hint font-agrave is-italic">Clique na prioridade ou marque etapas para recalcular automaticamente.</span>
            ${totalCount > 0
              ? `<button type="button" class="mini-action-btn" id="toggleAllSubsBtn">${allSubsDone ? 'Reabrir todas etapas' : 'Concluir todas etapas'}</button>`
              : ''}
          </div>
        </div>
      </section>

      <div class="tree-section-head">
        <h2 class="tree-section-title font-outfit fw-600">Ramificações e Subtarefas</h2>
        <button type="button" class="pill-btn pill-btn-soft" id="openLinkChildBtn">+ Vincular tarefa da agenda</button>
      </div>

      ${branchesHtml}

      <div class="add-child-card">
        <span class="panel-kicker font-bogle">ADICIONAR NOVA ETAPA NA ÁRVORE</span>
        <form class="add-child-row" id="addChildForm">
          <input
            type="text"
            id="addChildInput"
            class="apple-input font-outfit"
            placeholder="Nome da nova subtarefa..."
            required
          />
          <select id="addChildPrio" class="apple-input font-outfit" aria-label="Prioridade da nova subtarefa">
            <option value="baixa">Baixa</option>
            <option value="media" selected>Média</option>
            <option value="alta">Alta</option>
            <option value="urgente">Urgente</option>
          </select>
          <button type="submit" class="pill-btn pill-btn-primary">Adicionar etapa</button>
        </form>
      </div>
    `;

    /* Ligar eventos da Árvore */
    document.getElementById('toggleRootDoneBtn').addEventListener('click', () => {
      task.done = !task.done;
      saveTasksMap(tasksByDate);
      render();
    });

    const cycleRootPrioBtn = document.getElementById('cycleRootPrioBtn');
    if (cycleRootPrioBtn) {
      cycleRootPrioBtn.addEventListener('click', () => {
        const nextIdx = (PRIO_ORDER.indexOf(task.priority || 'media') + 1) % PRIO_ORDER.length;
        task.priority = PRIO_ORDER[nextIdx];
        saveTasksMap(tasksByDate);
        render();
      });
    }

    const toggleAllSubsBtn = document.getElementById('toggleAllSubsBtn');
    if (toggleAllSubsBtn) {
      toggleAllSubsBtn.addEventListener('click', () => {
        const nextVal = !allSubsDone;
        task.subtasks.forEach((s) => {
          s.done = nextVal;
        });
        saveTasksMap(tasksByDate);
        render();
      });
    }

    treeContentContainer.querySelectorAll('[data-toggle-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.toggleSub);
        if (!task.subtasks[idx]) return;
        task.subtasks[idx].done = !task.subtasks[idx].done;
        saveTasksMap(tasksByDate);
        render();
      });
    });

    treeContentContainer.querySelectorAll('[data-cycle-sub-prio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cycleSubPrio);
        const sub = task.subtasks[idx];
        if (!sub) return;
        const nextIdx = (PRIO_ORDER.indexOf(sub.priority || 'media') + 1) % PRIO_ORDER.length;
        sub.priority = PRIO_ORDER[nextIdx];
        saveTasksMap(tasksByDate);
        render();
      });
    });

    treeContentContainer.querySelectorAll('[data-up-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.upSub);
        if (idx <= 0) return;
        const temp = task.subtasks[idx - 1];
        task.subtasks[idx - 1] = task.subtasks[idx];
        task.subtasks[idx] = temp;
        saveTasksMap(tasksByDate);
        render();
      });
    });

    treeContentContainer.querySelectorAll('[data-down-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.downSub);
        if (idx >= task.subtasks.length - 1) return;
        const temp = task.subtasks[idx + 1];
        task.subtasks[idx + 1] = task.subtasks[idx];
        task.subtasks[idx] = temp;
        saveTasksMap(tasksByDate);
        render();
      });
    });

    treeContentContainer.querySelectorAll('[data-remove-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.removeSub);
        task.subtasks.splice(idx, 1);
        saveTasksMap(tasksByDate);
        render();
      });
    });

    document.getElementById('openLinkChildBtn').addEventListener('click', () => {
      openLinkChildSheet(date, task);
    });

    document.getElementById('addChildForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('addChildInput');
      const prioSelect = document.getElementById('addChildPrio');
      const title = input.value.trim();
      if (!title) {
        input.focus();
        return;
      }
      if (!Array.isArray(task.subtasks)) task.subtasks = [];
      task.subtasks.push({
        id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        done: false,
        priority: prioSelect.value || 'media'
      });
      saveTasksMap(tasksByDate);
      render();
    });
  }

  function render() {
    const allItems = flattenAllTasks();
    if (!activeSelection || !findTaskByRef(activeSelection.date, activeSelection.id)) {
      activeSelection = resolveInitialSelection();
    }
    renderSelectors(allItems);
    renderTree();
  }

  /* ------------------------------------------------------------------------
     Sheet Modal (Vincular Tarefa da Agenda / Conta / Ajuda)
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

  function openLinkChildSheet(parentDate, parentTask) {
    const candidates = flattenAllTasks().filter(({ task }) => task.id !== parentTask.id);
    const bodyHtml = candidates.length
      ? `
        <p class="font-agrave">Escolha uma tarefa cadastrada para vinculá-la como etapa de <strong>${escapeHtml(parentTask.title)}</strong>:</p>
        <div class="link-tasks-list">
          ${candidates
            .map(
              ({ date, task }) => `
              <button type="button" class="link-task-row" data-child-title="${escapeHtml(task.title)}" data-child-prio="${escapeHtml(task.priority || 'media')}" data-child-done="${task.done ? '1' : '0'}">
                <div>
                  <span class="link-task-title font-outfit">${escapeHtml(task.title)}</span>
                  <span class="link-task-meta">${escapeHtml(formatDateBadge(date))} às ${escapeHtml(task.time || '09:00')}</span>
                </div>
                <span class="prio-pill prio-pill--${escapeHtml(task.priority || 'media')}">${escapeHtml(PRIO_LABELS[task.priority] || 'Média')}</span>
              </button>
            `
            )
            .join('')}
        </div>
      `
      : '<p class="font-agrave">Nenhuma outra tarefa disponível para vínculo.</p>';

    openSheet(
      'ÁRVORE HIERÁRQUICA',
      'Vincular tarefa existente',
      bodyHtml,
      '<button type="button" class="pill-btn pill-btn-soft" id="closeChildModalBtn">Fechar</button>'
    );

    infoSheetBody.querySelectorAll('.link-task-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!Array.isArray(parentTask.subtasks)) parentTask.subtasks = [];
        parentTask.subtasks.push({
          id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: btn.dataset.childTitle,
          done: btn.dataset.childDone === '1',
          priority: btn.dataset.childPrio || 'media'
        });
        saveTasksMap(tasksByDate);
        closeSheet();
        render();
      });
    });

    const closeBtn = document.getElementById('closeChildModalBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeSheet);
  }

  function openAccountSheet() {
    openSheet(
      'CONTA CONECTADA VIA GOOGLE',
      currentUser.name,
      `
        <p><strong>E-mail:</strong> ${escapeHtml(currentUser.email)}</p>
        <p><strong>Foco atual:</strong> ${escapeHtml(currentUser.focus)}</p>
      `,
      `
        <a href="../02-login/index.html" class="pill-btn pill-btn-soft">Trocar conta Google</a>
        <a href="../08-configuracoes-perfil/index.html" class="pill-btn pill-btn-primary">Configurações de Perfil</a>
      `
    );
  }

  function openHelpSheet() {
    openSheet(
      'GUIA DA ÁRVORE',
      'Como gerenciar tarefas compostas',
      `
        <p>Selecione qualquer tarefa no painel esquerdo (que pode ser ocultado pelo ícone no topo) para inspecionar suas subtarefas conectadas.</p>
        <p>Sempre que uma etapa é marcada, reordenada ou adicionada, o percentual total é recalculado automaticamente na Agenda e na Gestão.</p>
      `,
      '<button type="button" class="pill-btn pill-btn-primary" id="sheetHelpOkBtn">Entendi</button>'
    );
    const okBtn = document.getElementById('sheetHelpOkBtn');
    if (okBtn) okBtn.addEventListener('click', closeSheet);
  }

  /* Eventos Globais */
  if (hideSelectorBtn) {
    hideSelectorBtn.addEventListener('click', () => setSelectorHidden(true));
  }
  if (showSelectorBtn) {
    showSelectorBtn.addEventListener('click', () => setSelectorHidden(false));
  }
  if (selectorSearchInput) {
    selectorSearchInput.addEventListener('input', () => {
      selectorFilter = selectorSearchInput.value;
      renderSelectors(flattenAllTasks());
    });
  }

  [desktopAccountBtn, mobileUserBtn, mobileAccountNavBtn].forEach((btn) => {
    if (btn) btn.addEventListener('click', openAccountSheet);
  });
  if (sidebarHelpBtn) sidebarHelpBtn.addEventListener('click', openHelpSheet);
  if (closeInfoSheetBtn) closeInfoSheetBtn.addEventListener('click', closeSheet);

  infoSheet.addEventListener('click', (e) => {
    if (e.target === infoSheet) closeSheet();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !infoSheet.hidden) closeSheet();
  });

  /* Inicialização */
  try {
    if (localStorage.getItem(SELECTOR_HIDDEN_KEY) === '1') {
      appShell.classList.add('is-selector-hidden');
    }
  } catch {
    /* ignora */
  }

  activeSelection = resolveInitialSelection();
  render();
})();
