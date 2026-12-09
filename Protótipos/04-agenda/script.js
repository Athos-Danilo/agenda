(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Estado do Usuário Conectado (Lido do Login/Cadastro ou Padrão)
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
          avatarUrl: parsed.avatarUrl || '',
          avatarTheme: parsed.avatarTheme || 'sapphire'
        };
      }
    }
  } catch {
    /* mantém fallback padrão */
  }

  /* ------------------------------------------------------------------------
     Dados Iniciais das Tarefas (Persistidos em localStorage)
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = 'tarefas_demo_tasks_v1';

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

  function loadTasks() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      /* ignora erro */
    }
    return JSON.parse(JSON.stringify(DEFAULT_TASKS));
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksByDate));
    } catch {
      /* ignora erro */
    }
  }

  const tasksByDate = loadTasks();

  /* ------------------------------------------------------------------------
     Estado da Interface
     ------------------------------------------------------------------------ */
  const TODAY_KEY = '2026-11-29';
  const PRIORITY_FILTERS = [
    { id: 'all', label: 'Todas' },
    { id: 'high', label: 'Urgente e Alta' },
    { id: 'media', label: 'Média' },
    { id: 'baixa', label: 'Baixa' }
  ];

  const PRIO_LABELS = {
    urgente: 'Urgente',
    alta: 'Alta',
    media: 'Média',
    baixa: 'Baixa'
  };

  const MONTHS_PT = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const WEEKDAYS_SHORT_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const state = {
    selectedDate: new Date(2026, 10, 29),
    viewYear: 2026,
    viewMonth: 10,
    expandSubtasks: true,
    priorityFilterIndex: 0,
    searchQuery: '',
    qcPriority: 'media',
    calendarHidden: false
  };

  /* ------------------------------------------------------------------------
     Referências DOM
     ------------------------------------------------------------------------ */
  const appShell = document.querySelector('.app-shell');
  const toggleCalendarBtn = document.getElementById('toggleCalendarBtn');
  const toggleCalendarText = document.getElementById('toggleCalendarText');
  const inlinePrevDayBtn = document.getElementById('inlinePrevDayBtn');
  const inlineNextDayBtn = document.getElementById('inlineNextDayBtn');
  const inlineDateLabel = document.getElementById('inlineDateLabel');
  const inlineQuickCreateBtn = document.getElementById('inlineQuickCreateBtn');

  const desktopUserInitials = document.getElementById('desktopUserInitials');
  const desktopUserName = document.getElementById('desktopUserName');
  const mobileUserInitials = document.getElementById('mobileUserInitials');

  const selectedDateHeading = document.getElementById('selectedDateHeading');
  const calendarMonthLabel = document.getElementById('calendarMonthLabel');
  const desktopCalendarGrid = document.getElementById('desktopCalendarGrid');
  const prevDayBtn = document.getElementById('prevDayBtn');
  const nextDayBtn = document.getElementById('nextDayBtn');
  const prevMonthBtn = document.getElementById('prevMonthBtn');
  const nextMonthBtn = document.getElementById('nextMonthBtn');

  const dayStatusSummary = document.getElementById('dayStatusSummary');
  const openQuickCreateBtn = document.getElementById('openQuickCreateBtn');
  const toggleSubtasksBtn = document.getElementById('toggleSubtasksBtn');
  const cyclePriorityBtn = document.getElementById('cyclePriorityBtn');
  const priorityFilterLabel = document.getElementById('priorityFilterLabel');
  const sidebarPriorityBtn = document.getElementById('sidebarPriorityBtn');

  const timelineCountTitle = document.getElementById('timelineCountTitle');
  const timelineCompositeBadge = document.getElementById('timelineCompositeBadge');
  const jumpTodayBtn = document.getElementById('jumpTodayBtn');
  const timelineSearchInput = document.getElementById('timelineSearchInput');
  const dayProgressText = document.getElementById('dayProgressText');
  const dayProgressFill = document.getElementById('dayProgressFill');
  const timelineContainer = document.getElementById('timelineContainer');

  /* Mobile DOM */
  const mobileHeaderDate = document.getElementById('mobileHeaderDate');
  const mobileCalendarToggle = document.getElementById('mobileCalendarToggle');
  const mobileMonthDrawer = document.getElementById('mobileMonthDrawer');
  const mobileDrawerMonth = document.getElementById('mobileDrawerMonth');
  const mobileDrawerGrid = document.getElementById('mobileDrawerGrid');
  const mobilePrevMonth = document.getElementById('mobilePrevMonth');
  const mobileNextMonth = document.getElementById('mobileNextMonth');
  const mobileWeekStrip = document.getElementById('mobileWeekStrip');
  const mobileFilterBtn = document.getElementById('mobileFilterBtn');
  const mobileQuickAddBtn = document.getElementById('mobileQuickAddBtn');

  /* Modais */
  const quickCreateSheet = document.getElementById('quickCreateSheet');
  const closeQuickCreateBtn = document.getElementById('closeQuickCreateBtn');
  const quickCreateForm = document.getElementById('quickCreateForm');
  const qcTitle = document.getElementById('qcTitle');
  const qcTime = document.getElementById('qcTime');
  const qcDuration = document.getElementById('qcDuration');
  const qcSubtasks = document.getElementById('qcSubtasks');
  const qcPrioButtons = document.querySelectorAll('[data-qc-prio]');

  const infoSheet = document.getElementById('infoSheet');
  const closeInfoSheetBtn = document.getElementById('closeInfoSheetBtn');
  const confirmInfoSheetBtn = document.getElementById('confirmInfoSheetBtn');
  const infoSheetKicker = document.getElementById('infoSheetKicker');
  const infoSheetTitle = document.getElementById('infoSheetTitle');
  const infoSheetBody = document.getElementById('infoSheetBody');
  const infoSheetActions = document.getElementById('infoSheetActions');

  const desktopAccountBtn = document.getElementById('desktopAccountBtn');
  const mobileUserBtn = document.getElementById('mobileUserBtn');
  const mobileAccountNavBtn = document.getElementById('mobileAccountNavBtn');
  const sidebarHelpBtn = document.getElementById('sidebarHelpBtn');
  const sidebarSettingsBtn = document.getElementById('sidebarSettingsBtn');

  /* ------------------------------------------------------------------------
     Utilitários de Data & Filtros
     ------------------------------------------------------------------------ */
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatSelectedTitle(date) {
    const key = toDateKey(date);
    const day = date.getDate();
    const monthShort = MONTHS_PT[date.getMonth()].slice(0, 3);
    const prefix = key === TODAY_KEY ? 'Hoje' : WEEKDAYS_SHORT_PT[date.getDay()];
    return `${prefix}, ${day} ${monthShort} ${date.getFullYear()}`;
  }

  function formatMobileHeaderDate(date) {
    const day = date.getDate();
    const monthShort = MONTHS_PT[date.getMonth()].slice(0, 3);
    const weekday = WEEKDAYS_SHORT_PT[date.getDay()];
    return `${weekday}, ${day} ${monthShort}`;
  }

  function getDayTasks(dateKey) {
    return (tasksByDate[dateKey] || []).slice().sort((a, b) => a.time.localeCompare(b.time));
  }

  function filterTasks(tasks) {
    const filterId = PRIORITY_FILTERS[state.priorityFilterIndex].id;
    const query = state.searchQuery.trim().toLowerCase();

    return tasks.filter((t) => {
      if (filterId === 'high' && t.priority !== 'urgente' && t.priority !== 'alta') {
        return false;
      }
      if (filterId === 'media' && t.priority !== 'media') {
        return false;
      }
      if (filterId === 'baixa' && t.priority !== 'baixa') {
        return false;
      }
      if (query) {
        const hay = `${t.title} ${t.desc} ${(t.subtasks || []).map((s) => s.title).join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  /* ------------------------------------------------------------------------
     Renderização do Usuário Conectado
     ------------------------------------------------------------------------ */
  function renderUser() {
    [desktopUserInitials, mobileUserInitials].forEach((el) => {
      if (!el) return;
      if (currentUser.avatarUrl) {
        el.innerHTML = `<img src="${escapeHtml(currentUser.avatarUrl)}" alt="${escapeHtml(currentUser.name)}" />`;
      } else {
        el.textContent = currentUser.initials;
      }
    });
    if (desktopUserName) desktopUserName.textContent = currentUser.name;
  }

  /* ------------------------------------------------------------------------
     Renderização do Calendário Mensal (Desktop + Drawer Mobile)
     ------------------------------------------------------------------------ */
  function buildMonthGrid(containerEl) {
    if (!containerEl) return;
    containerEl.innerHTML = '';

    const firstDay = new Date(state.viewYear, state.viewMonth, 1);
    const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
    // Segunda = 0 ... Domingo = 6
    const offset = (firstDay.getDay() + 6) % 7;

    for (let i = 0; i < offset; i += 1) {
      const empty = document.createElement('span');
      empty.className = 'cal-day-btn is-empty';
      containerEl.appendChild(empty);
    }

    const selectedKey = toDateKey(state.selectedDate);

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(state.viewYear, state.viewMonth, day);
      const dateKey = toDateKey(dateObj);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = String(day);
      btn.className = 'cal-day-btn';

      if ((tasksByDate[dateKey] && tasksByDate[dateKey].length > 0)) {
        btn.classList.add('has-tasks');
      }
      if (dateKey === TODAY_KEY) {
        btn.classList.add('is-today');
      }
      if (dateKey === selectedKey) {
        btn.classList.add('is-selected');
        btn.setAttribute('aria-current', 'date');
      }

      btn.addEventListener('click', () => {
        state.selectedDate = dateObj;
        renderAll();
      });

      containerEl.appendChild(btn);
    }
  }

  function renderCalendars() {
    const monthTitle = `${MONTHS_PT[state.viewMonth]} ${state.viewYear}`;
    if (calendarMonthLabel) calendarMonthLabel.textContent = monthTitle;
    if (mobileDrawerMonth) mobileDrawerMonth.textContent = monthTitle;
    if (selectedDateHeading) selectedDateHeading.textContent = formatSelectedTitle(state.selectedDate);
    if (mobileHeaderDate) mobileHeaderDate.textContent = formatMobileHeaderDate(state.selectedDate);
    if (inlineDateLabel) {
      const isToday = toDateKey(state.selectedDate) === TODAY_KEY;
      inlineDateLabel.textContent = isToday
        ? `Hoje, ${state.selectedDate.getDate()} ${MONTHS_PT[state.selectedDate.getMonth()].slice(0, 3)}`
        : formatMobileHeaderDate(state.selectedDate);
    }

    buildMonthGrid(desktopCalendarGrid);
    buildMonthGrid(mobileDrawerGrid);
    renderMobileWeekStrip();

    const isToday = toDateKey(state.selectedDate) === TODAY_KEY;
    if (jumpTodayBtn) jumpTodayBtn.hidden = isToday;
  }

  function renderMobileWeekStrip() {
    if (!mobileWeekStrip) return;
    mobileWeekStrip.innerHTML = '';

    // 7 dias centrados em torno do dia selecionado (3 antes, 3 depois)
    for (let offset = -3; offset <= 3; offset += 1) {
      const d = new Date(state.selectedDate);
      d.setDate(state.selectedDate.getDate() + offset);
      const key = toDateKey(d);
      const isSelected = key === toDateKey(state.selectedDate);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mobile-week-day ${isSelected ? 'is-selected' : ''}`;
      btn.innerHTML = `<span>${WEEKDAYS_SHORT_PT[d.getDay()]}</span><strong>${d.getDate()}</strong>`;
      btn.addEventListener('click', () => {
        state.selectedDate = d;
        state.viewYear = d.getFullYear();
        state.viewMonth = d.getMonth();
        renderAll();
      });
      mobileWeekStrip.appendChild(btn);
    }
  }

  /* ------------------------------------------------------------------------
     Renderização da Timeline e Tarefas Compostas
     ------------------------------------------------------------------------ */
  function renderTimeline() {
    if (!timelineContainer) return;

    const selectedKey = toDateKey(state.selectedDate);
    const allTasks = getDayTasks(selectedKey);
    const visibleTasks = filterTasks(allTasks);

    const activeTasks = allTasks.filter((t) => !t.blocked);
    const doneCount = activeTasks.filter((t) => t.done).length;
    const compositeList = visibleTasks.filter((t) => t.subtasks && t.subtasks.length > 0);
    const pendingComposites = allTasks.filter(
      (t) => t.subtasks && t.subtasks.length > 0 && !t.done
    ).length;

    if (timelineCountTitle) {
      timelineCountTitle.textContent = `${visibleTasks.length} ${
        visibleTasks.length === 1 ? 'Tarefa' : 'Tarefas'
      }`;
    }

    if (timelineCompositeBadge) {
      timelineCompositeBadge.textContent = `${compositeList.length} ${
        compositeList.length === 1 ? 'Composta' : 'Compostas'
      }`;
    }

    if (dayStatusSummary) {
      dayStatusSummary.innerHTML =
        pendingComposites > 0
          ? `<strong class="fw-700">${pendingComposites} ${
              pendingComposites === 1 ? 'tarefa composta' : 'tarefas compostas'
            }</strong> em andamento neste dia`
          : `<strong class="fw-700">${activeTasks.length} ${
              activeTasks.length === 1 ? 'compromisso' : 'compromissos'
            }</strong> planejados neste dia`;
    }

    const total = activeTasks.length;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    if (dayProgressText) {
      dayProgressText.textContent =
        total > 0
          ? `Progresso do dia: ${doneCount} de ${total} tarefas concluídas (${pct}%)`
          : 'Sem tarefas pendentes para este dia';
    }
    if (dayProgressFill) {
      dayProgressFill.style.width = `${pct}%`;
    }

    if (priorityFilterLabel) {
      priorityFilterLabel.textContent = PRIORITY_FILTERS[state.priorityFilterIndex].label;
    }
    if (mobileFilterBtn) {
      mobileFilterBtn.textContent = PRIORITY_FILTERS[state.priorityFilterIndex].label;
    }
    if (toggleSubtasksBtn) {
      toggleSubtasksBtn.textContent = state.expandSubtasks
        ? 'Recolher Subtarefas'
        : 'Expandir Subtarefas';
    }

    timelineContainer.innerHTML = '';

    if (visibleTasks.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'empty-state-box';
      emptyBox.innerHTML = `
        <h3 class="font-outfit fw-600">Nenhuma tarefa encontrada</h3>
        <p class="font-agrave">Este dia ainda está livre ou nenhuma tarefa corresponde ao filtro atual.</p>
        <button type="button" class="pill-btn pill-btn-primary" style="max-width: 240px;" id="emptyAddBtn">
          Adicionar Tarefa neste dia
        </button>
      `;
      timelineContainer.appendChild(emptyBox);
      const emptyAddBtn = document.getElementById('emptyAddBtn');
      if (emptyAddBtn) {
        emptyAddBtn.addEventListener('click', openQuickCreateModal);
      }
      return;
    }

    visibleTasks.forEach((task) => {
      const slot = document.createElement('div');
      slot.className = 'timeline-slot';

      const hourLabel = document.createElement('span');
      hourLabel.className = 'slot-hour font-outfit';
      hourLabel.textContent = task.time;

      const card = document.createElement('article');
      card.className = `task-card prio-${task.priority}${task.blocked ? ' is-blocked' : ''}${
        task.done ? ' is-done' : ''
      }`;

      const hasSub = task.subtasks && task.subtasks.length > 0;
      const doneSub = hasSub ? task.subtasks.filter((s) => s.done).length : 0;
      const subPct = hasSub ? Math.round((doneSub / task.subtasks.length) * 100) : 0;

      const topRow = document.createElement('div');
      topRow.className = 'task-top-row';

      const leftCluster = document.createElement('div');
      leftCluster.className = 'task-left-cluster';

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = `task-check-btn ${task.done ? 'is-checked' : ''}`;
      checkBtn.setAttribute('aria-label', task.done ? 'Marcar como pendente' : 'Concluir tarefa');
      checkBtn.textContent = task.done ? '✓' : '';
      checkBtn.addEventListener('click', () => {
        task.done = !task.done;
        if (hasSub && task.done) {
          task.subtasks.forEach((s) => {
            s.done = true;
          });
        }
        saveTasks();
        renderAll();
      });

      const headingInline = document.createElement('div');
      headingInline.className = 'task-heading-inline';
      headingInline.innerHTML = `
        <div class="task-time-line">
          <span class="task-hour-tag font-outfit">${task.time}</span>
          <span class="task-title font-outfit">${escapeHtml(task.title)}</span>
        </div>
        <div class="task-desc font-agrave">${escapeHtml(task.desc)}</div>
      `;

      leftCluster.appendChild(checkBtn);
      leftCluster.appendChild(headingInline);

      const rightCluster = document.createElement('div');
      rightCluster.className = 'task-right-cluster';
      rightCluster.innerHTML = `
        ${
          task.blocked
            ? '<span class="prio-pill is-media font-outfit">Reservado</span>'
            : `<span class="prio-pill is-${task.priority} font-outfit">${PRIO_LABELS[task.priority]}</span>`
        }
        <span class="task-duration font-outfit">${escapeHtml(task.duration)}</span>
      `;

      topRow.appendChild(leftCluster);
      topRow.appendChild(rightCluster);
      card.appendChild(topRow);

      if (hasSub) {
        const metaBar = document.createElement('div');
        metaBar.className = 'composite-meta-bar';
        metaBar.innerHTML = `
          <div class="composite-progress-wrap">
            <span class="composite-badge font-outfit">${doneSub}/${task.subtasks.length} subtarefas</span>
            <div class="composite-mini-bar" aria-hidden="true">
              <div class="composite-mini-fill" style="width: ${subPct}%;"></div>
            </div>
          </div>
          <a href="../07-detalhes-tarefa/index.html?date=${encodeURIComponent(selectedKey)}&id=${encodeURIComponent(task.id)}" class="composite-detail-link font-outfit">
            Ver árvore completa →
          </a>
        `;
        card.appendChild(metaBar);

        const detailLink = metaBar.querySelector('.composite-detail-link');
        if (detailLink) {
          detailLink.addEventListener('click', () => {
            try {
              localStorage.setItem('tarefas_selected_task', JSON.stringify({ date: selectedKey, id: task.id }));
            } catch {
              /* ignora */
            }
          });
        }

        if (state.expandSubtasks) {
          const subList = document.createElement('div');
          subList.className = 'subtasks-list';

          task.subtasks.forEach((sub) => {
            const subBtn = document.createElement('button');
            subBtn.type = 'button';
            subBtn.className = `subtask-item ${sub.done ? 'is-done' : ''}`;
            subBtn.innerHTML = `
              <span class="subtask-left">
                <span class="subtask-box" aria-hidden="true">${sub.done ? '✓' : ''}</span>
                <span class="subtask-title font-outfit">${escapeHtml(sub.title)}</span>
              </span>
              <span class="subtask-state font-agrave is-italic">${sub.done ? 'concluída' : 'pendente'}</span>
            `;

            subBtn.addEventListener('click', () => {
              sub.done = !sub.done;
              task.done = task.subtasks.every((item) => item.done);
              saveTasks();
              renderAll();
            });

            subList.appendChild(subBtn);
          });

          card.appendChild(subList);
        }
      }

      slot.appendChild(hourLabel);
      slot.appendChild(card);
      timelineContainer.appendChild(slot);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function renderAll() {
    renderCalendars();
    renderTimeline();
  }

  /* ------------------------------------------------------------------------
     Navegação de Dias / Meses e Filtros
     ------------------------------------------------------------------------ */
  function shiftDay(delta) {
    const next = new Date(state.selectedDate);
    next.setDate(next.getDate() + delta);
    state.selectedDate = next;
    state.viewYear = next.getFullYear();
    state.viewMonth = next.getMonth();
    renderAll();
  }

  function shiftMonth(delta) {
    const target = new Date(state.viewYear, state.viewMonth + delta, 1);
    state.viewYear = target.getFullYear();
    state.viewMonth = target.getMonth();
    renderCalendars();
  }

  if (prevDayBtn) prevDayBtn.addEventListener('click', () => shiftDay(-1));
  if (nextDayBtn) nextDayBtn.addEventListener('click', () => shiftDay(1));
  if (inlinePrevDayBtn) inlinePrevDayBtn.addEventListener('click', () => shiftDay(-1));
  if (inlineNextDayBtn) inlineNextDayBtn.addEventListener('click', () => shiftDay(1));
  if (prevMonthBtn) prevMonthBtn.addEventListener('click', () => shiftMonth(-1));
  if (nextMonthBtn) nextMonthBtn.addEventListener('click', () => shiftMonth(1));
  if (mobilePrevMonth) mobilePrevMonth.addEventListener('click', () => shiftMonth(-1));
  if (mobileNextMonth) mobileNextMonth.addEventListener('click', () => shiftMonth(1));

  /* Ocultar / Mostrar painel do calendário */
  function applyCalendarVisibility(hidden) {
    state.calendarHidden = hidden;
    if (appShell) appShell.classList.toggle('is-calendar-hidden', hidden);
    if (toggleCalendarBtn) toggleCalendarBtn.setAttribute('aria-expanded', String(!hidden));
    if (toggleCalendarText) {
      toggleCalendarText.textContent = hidden ? 'Mostrar calendário' : 'Ocultar calendário';
    }
    try {
      localStorage.setItem('tarefas_calendar_hidden', hidden ? '1' : '0');
    } catch {
      /* ignora erro */
    }
  }

  try {
    if (localStorage.getItem('tarefas_calendar_hidden') === '1') {
      applyCalendarVisibility(true);
    }
  } catch {
    /* mantém padrão visível */
  }

  if (toggleCalendarBtn) {
    toggleCalendarBtn.addEventListener('click', () => {
      applyCalendarVisibility(!state.calendarHidden);
    });
  }

  if (jumpTodayBtn) {
    jumpTodayBtn.addEventListener('click', () => {
      state.selectedDate = new Date(2026, 10, 29);
      state.viewYear = 2026;
      state.viewMonth = 10;
      renderAll();
    });
  }

  if (toggleSubtasksBtn) {
    toggleSubtasksBtn.addEventListener('click', () => {
      state.expandSubtasks = !state.expandSubtasks;
      renderTimeline();
    });
  }

  function cyclePriority() {
    state.priorityFilterIndex = (state.priorityFilterIndex + 1) % PRIORITY_FILTERS.length;
    renderTimeline();
  }

  if (cyclePriorityBtn) cyclePriorityBtn.addEventListener('click', cyclePriority);
  if (sidebarPriorityBtn) sidebarPriorityBtn.addEventListener('click', cyclePriority);
  if (mobileFilterBtn) mobileFilterBtn.addEventListener('click', cyclePriority);

  if (timelineSearchInput) {
    timelineSearchInput.addEventListener('input', (event) => {
      state.searchQuery = event.target.value || '';
      renderTimeline();
    });
  }

  if (mobileCalendarToggle && mobileMonthDrawer) {
    mobileCalendarToggle.addEventListener('click', () => {
      const opening = mobileMonthDrawer.hidden;
      mobileMonthDrawer.hidden = !opening;
      mobileCalendarToggle.setAttribute('aria-expanded', String(opening));
    });
  }

  /* ------------------------------------------------------------------------
     Modal Rápido de Nova Tarefa
     ------------------------------------------------------------------------ */
  function openQuickCreateModal() {
    if (!quickCreateSheet) return;
    quickCreateSheet.hidden = false;
    quickCreateSheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (qcTitle) qcTitle.focus();
  }

  function closeQuickCreateModal() {
    if (!quickCreateSheet) return;
    quickCreateSheet.hidden = true;
    quickCreateSheet.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (openQuickCreateBtn) openQuickCreateBtn.addEventListener('click', openQuickCreateModal);
  if (inlineQuickCreateBtn) inlineQuickCreateBtn.addEventListener('click', openQuickCreateModal);
  if (mobileQuickAddBtn) mobileQuickAddBtn.addEventListener('click', openQuickCreateModal);
  if (closeQuickCreateBtn) closeQuickCreateBtn.addEventListener('click', closeQuickCreateModal);

  if (quickCreateSheet) {
    quickCreateSheet.addEventListener('click', (event) => {
      if (event.target === quickCreateSheet) closeQuickCreateModal();
    });
  }

  qcPrioButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-qc-prio') || 'media';
      state.qcPriority = val;
      qcPrioButtons.forEach((b) => b.classList.toggle('is-selected', b === btn));
    });
  });

  if (quickCreateForm) {
    quickCreateForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = qcTitle ? qcTitle.value.trim() : '';
      if (!title) return;

      const time = qcTime && qcTime.value ? qcTime.value : '11:00';
      const duration = qcDuration ? qcDuration.value : '1h';
      const rawSubs = qcSubtasks ? qcSubtasks.value.split('\n').map((s) => s.trim()).filter(Boolean) : [];

      const newTask = {
        id: `t-${Date.now()}`,
        time,
        duration,
        title,
        desc:
          rawSubs.length > 0
            ? `Tarefa composta por ${rawSubs.length} subtarefas`
            : 'Criada diretamente na agenda',
        priority: state.qcPriority,
        done: false,
        blocked: false,
        subtasks: rawSubs.map((subTitle, idx) => ({
          id: `s-${Date.now()}-${idx}`,
          title: subTitle,
          done: false
        }))
      };

      const key = toDateKey(state.selectedDate);
      if (!tasksByDate[key]) tasksByDate[key] = [];
      tasksByDate[key].push(newTask);
      saveTasks();

      if (qcTitle) qcTitle.value = '';
      if (qcSubtasks) qcSubtasks.value = '';
      closeQuickCreateModal();
      renderAll();
    });
  }

  /* ------------------------------------------------------------------------
     Sheets Informativos (Perfil Google, Ajuda, Ajustes e Telas 05/06/07)
     ------------------------------------------------------------------------ */
  function openInfoSheet({ kicker, title, htmlBody, actionHtml }) {
    if (!infoSheet) return;
    if (infoSheetKicker) infoSheetKicker.textContent = kicker;
    if (infoSheetTitle) infoSheetTitle.textContent = title;
    if (infoSheetBody) infoSheetBody.innerHTML = htmlBody;
    if (infoSheetActions) {
      infoSheetActions.innerHTML =
        actionHtml || '<button type="button" class="pill-btn pill-btn-primary" id="confirmInfoSheetBtn">Fechar</button>';
      const btn = document.getElementById('confirmInfoSheetBtn');
      if (btn) btn.addEventListener('click', closeInfoSheet);
    }

    infoSheet.hidden = false;
    infoSheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeInfoSheet() {
    if (!infoSheet) return;
    infoSheet.hidden = true;
    infoSheet.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openAccountSheet() {
    openInfoSheet({
      kicker: 'CONTA GOOGLE CONECTADA',
      title: currentUser.name,
      htmlBody: `
        <p style="margin:0 0 10px;"><strong>E-mail:</strong> ${escapeHtml(currentUser.email)}</p>
        <p style="margin:0;"><strong>Foco inicial:</strong> ${escapeHtml(currentUser.focus)}</p>
      `,
      actionHtml: `
        <a href="../08-configuracoes-perfil/index.html" class="pill-btn pill-btn-primary">Configurações de Perfil</a>
        <a href="../02-login/index.html" class="pill-btn pill-btn-outline">Trocar conta Google</a>
      `
    });
  }

  function showFutureScreenSheet(screenKey, extraTitle) {
    const map = {
      gestao: {
        kicker: 'PRÓXIMA TELA · 05-GESTAO-TAREFAS',
        title: 'Gestão de Tarefas',
        desc: 'Esta será a Tela 05 do fluxo: listagem geral de todas as tarefas com busca avançada, filtros combinados por status, data e prioridade, além de ações rápidas.'
      },
      'nova-tarefa': {
        kicker: 'PRÓXIMA TELA · 06-CADASTRO-TAREFA',
        title: 'Cadastro Completo de Tarefa',
        desc: 'Esta será a Tela 06 do fluxo: formulário dedicado para definir título, data/horário, nível de prioridade e montar a composição por subtarefas.'
      },
      compostas: {
        kicker: 'PRÓXIMA TELA · 07-DETALHES-TAREFA',
        title: extraTitle ? `Detalhes: ${escapeHtml(extraTitle)}` : 'Detalhes da Tarefa Composta',
        desc: 'Esta será a Tela 07 do fluxo: visualização em árvore hierárquica da tarefa principal com todas as tarefas filhas que a compõem e barra de conclusão automática.'
      }
    };
    const info = map[screenKey];
    if (!info) return;
    openInfoSheet({
      kicker: info.kicker,
      title: info.title,
      htmlBody: `<p style="margin:0;">${info.desc}</p>`
    });
  }

  if (desktopAccountBtn) desktopAccountBtn.addEventListener('click', openAccountSheet);
  if (mobileUserBtn) mobileUserBtn.addEventListener('click', openAccountSheet);
  if (mobileAccountNavBtn) mobileAccountNavBtn.addEventListener('click', openAccountSheet);

  if (sidebarHelpBtn) {
    sidebarHelpBtn.addEventListener('click', () => {
      openInfoSheet({
        kicker: 'AJUDA · AGENDA TAREFAS',
        title: 'Como usar a Agenda',
        htmlBody:
          '<p style="margin:0;">Clique nos dias do calendário para navegar, marque os círculos para concluir tarefas e expanda as tarefas compostas para acompanhar cada subtarefa. Use o botão <strong>Nova Tarefa</strong> para criar novos itens na hora.</p>'
      });
    });
  }

  if (sidebarSettingsBtn) {
    sidebarSettingsBtn.addEventListener('click', () => {
      openInfoSheet({
        kicker: 'AJUSTES RÁPIDOS',
        title: 'Preferências da Agenda',
        htmlBody:
          '<p style="margin:0 0 12px;">Deseja restaurar os compromissos iniciais de demonstração da agenda?</p>',
        actionHtml: `
          <button type="button" class="pill-btn pill-btn-soft" id="resetDemoTasksBtn">Restaurar tarefas de exemplo</button>
          <button type="button" class="pill-btn pill-btn-primary" id="confirmInfoSheetBtn">Fechar</button>
        `
      });
      const resetBtn = document.getElementById('resetDemoTasksBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          localStorage.removeItem(STORAGE_KEY);
          window.location.reload();
        });
      }
    });
  }

  if (closeInfoSheetBtn) closeInfoSheetBtn.addEventListener('click', closeInfoSheet);
  if (confirmInfoSheetBtn) confirmInfoSheetBtn.addEventListener('click', closeInfoSheet);
  if (infoSheet) {
    infoSheet.addEventListener('click', (event) => {
      if (event.target === infoSheet) closeInfoSheet();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (quickCreateSheet && !quickCreateSheet.hidden) closeQuickCreateModal();
      if (infoSheet && !infoSheet.hidden) closeInfoSheet();
    }
  });

  /* Inicialização */
  const urlDate = new URLSearchParams(window.location.search).get('date');
  if (urlDate && /^\d{4}-\d{2}-\d{2}$/.test(urlDate)) {
    const [y, m, d] = urlDate.split('-').map(Number);
    if (y && m && d) {
      state.selectedDate = new Date(y, m - 1, d);
      state.viewYear = y;
      state.viewMonth = m - 1;
    }
  }

  renderUser();
  renderAll();
})();
