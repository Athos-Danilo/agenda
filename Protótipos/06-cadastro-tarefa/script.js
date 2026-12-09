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
      /* ignora erro */
    }
  }

  let tasksByDate = loadTasksMap();

  /* ------------------------------------------------------------------------
     Estado do Formulário
     ------------------------------------------------------------------------ */
  const PRIO_ORDER = ['baixa', 'media', 'alta', 'urgente'];
  const PRIO_LABELS = {
    baixa: 'Baixa',
    media: 'Média',
    alta: 'Alta',
    urgente: 'Urgente'
  };
  const MONTHS_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  let editingTarget = null; // { date, id, done }
  let selectedPriority = 'media';
  let stagedSubtasks = [];

  /* Elementos DOM */
  const desktopUserInitials = document.getElementById('desktopUserInitials');
  const desktopUserName = document.getElementById('desktopUserName');
  const mobileUserInitials = document.getElementById('mobileUserInitials');
  const desktopAccountBtn = document.getElementById('desktopAccountBtn');
  const mobileUserBtn = document.getElementById('mobileUserBtn');
  const mobileAccountNavBtn = document.getElementById('mobileAccountNavBtn');
  const sidebarHelpBtn = document.getElementById('sidebarHelpBtn');

  const formKicker = document.getElementById('formKicker');
  const formHeading = document.getElementById('formHeading');
  const mobileModeTag = document.getElementById('mobileModeTag');

  const taskForm = document.getElementById('taskForm');
  const taskTitleInput = document.getElementById('taskTitleInput');
  const titleError = document.getElementById('titleError');
  const taskDescInput = document.getElementById('taskDescInput');
  const taskDateInput = document.getElementById('taskDateInput');
  const taskTimeInput = document.getElementById('taskTimeInput');
  const taskDurationSelect = document.getElementById('taskDurationSelect');
  const priorityOptions = document.querySelectorAll('.priority-option');
  const taskBlockedToggle = document.getElementById('taskBlockedToggle');

  const newSubtaskInput = document.getElementById('newSubtaskInput');
  const newSubtaskPrio = document.getElementById('newSubtaskPrio');
  const addSubtaskBtn = document.getElementById('addSubtaskBtn');
  const openLinkTaskSheetBtn = document.getElementById('openLinkTaskSheetBtn');
  const subtasksList = document.getElementById('subtasksList');

  const deleteTaskBtn = document.getElementById('deleteTaskBtn');
  const saveAndTreeBtn = document.getElementById('saveAndTreeBtn');

  const livePreviewCard = document.getElementById('livePreviewCard');
  const previewTypeBadge = document.getElementById('previewTypeBadge');
  const summaryDate = document.getElementById('summaryDate');
  const summaryPrio = document.getElementById('summaryPrio');
  const summarySubCount = document.getElementById('summarySubCount');
  const saveToast = document.getElementById('saveToast');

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

  /* Helpers */
  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDateDisplay(isoDate) {
    if (!isoDate) return '29 Nov 2026';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    return `${String(d).padStart(2, '0')} ${MONTHS_SHORT[m - 1] || ''} ${y}`;
  }

  function showToast(message) {
    saveToast.textContent = message;
    saveToast.hidden = false;
  }

  function setPriority(prio) {
    selectedPriority = PRIO_LABELS[prio] ? prio : 'media';
    priorityOptions.forEach((btn) => {
      const active = btn.dataset.prio === selectedPriority;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    renderPreview();
  }

  function ensureDurationOption(value) {
    if (!value) return;
    const exists = Array.from(taskDurationSelect.options).some((opt) => opt.value === value);
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = value;
      taskDurationSelect.appendChild(opt);
    }
    taskDurationSelect.value = value;
  }

  /* ------------------------------------------------------------------------
     Carregar Modo Edição ou Parâmetros
     ------------------------------------------------------------------------ */
  function initFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const paramDate = params.get('date');
    const paramId = params.get('id');

    if (paramDate) {
      taskDateInput.value = paramDate;
    }

    if (paramDate && paramId && Array.isArray(tasksByDate[paramDate])) {
      const existing = tasksByDate[paramDate].find((t) => t.id === paramId);
      if (existing) {
        editingTarget = { date: paramDate, id: paramId, done: Boolean(existing.done) };
        formKicker.textContent = 'MODO DE EDIÇÃO';
        formHeading.textContent = 'Editar Tarefa';
        mobileModeTag.textContent = 'Editar';
        document.title = 'Editar Tarefa | Tarefas';

        taskTitleInput.value = existing.title || '';
        taskDescInput.value = existing.desc || '';
        taskDateInput.value = paramDate;
        taskTimeInput.value = existing.time || '09:00';
        ensureDurationOption(existing.duration || '1h');
        taskBlockedToggle.checked = Boolean(existing.blocked);
        selectedPriority = existing.priority || 'media';

        stagedSubtasks = Array.isArray(existing.subtasks)
          ? existing.subtasks.map((s) => ({
              id: s.id || `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              title: s.title,
              done: Boolean(s.done),
              priority: s.priority || 'media'
            }))
          : [];

        deleteTaskBtn.hidden = false;
      }
    }

    if (params.get('composite') === '1' && newSubtaskInput) {
      setTimeout(() => newSubtaskInput.focus(), 120);
    }

    setPriority(selectedPriority);
    renderSubtasks();
    renderPreview();
  }

  /* ------------------------------------------------------------------------
     Renderização das Subtarefas em Edição
     ------------------------------------------------------------------------ */
  function addSubtask(title, prio = 'media', done = false) {
    const trimmed = String(title || '').trim();
    if (!trimmed) return;
    stagedSubtasks.push({
      id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmed,
      done: Boolean(done),
      priority: PRIO_LABELS[prio] ? prio : 'media'
    });
    renderSubtasks();
    renderPreview();
  }

  function renderSubtasks() {
    subtasksList.innerHTML = '';

    if (stagedSubtasks.length === 0) {
      subtasksList.innerHTML = `
        <div class="staged-empty font-agrave is-italic">
          Nenhuma etapa adicionada ainda. Você pode criar etapas acima ou vincular tarefas já cadastradas na agenda.
        </div>
      `;
      return;
    }

    stagedSubtasks.forEach((sub, idx) => {
      const row = document.createElement('div');
      row.className = `staged-subtask-item${sub.done ? ' is-done' : ''}`;

      const prioKey = sub.priority || 'media';
      row.innerHTML = `
        <button type="button" class="sub-check-btn${sub.done ? ' is-checked' : ''}" aria-label="Alternar conclusão da etapa">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12.5L10 17.5L19 7.5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <span class="staged-sub-title font-outfit">${escapeHtml(sub.title)}</span>
        <div class="staged-sub-actions">
          <button type="button" class="sub-prio-cycle sub-prio-cycle--${escapeHtml(prioKey)}" title="Trocar prioridade da etapa">
            ${escapeHtml(PRIO_LABELS[prioKey] || 'Média')}
          </button>
          <button type="button" class="icon-mini-btn" data-move-up aria-label="Subir etapa" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="icon-mini-btn" data-move-down aria-label="Descer etapa" ${idx === stagedSubtasks.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="icon-mini-btn" data-remove aria-label="Remover etapa">✕</button>
        </div>
      `;

      row.querySelector('.sub-check-btn').addEventListener('click', () => {
        sub.done = !sub.done;
        renderSubtasks();
        renderPreview();
      });

      row.querySelector('.sub-prio-cycle').addEventListener('click', () => {
        const nextIdx = (PRIO_ORDER.indexOf(sub.priority || 'media') + 1) % PRIO_ORDER.length;
        sub.priority = PRIO_ORDER[nextIdx];
        renderSubtasks();
        renderPreview();
      });

      row.querySelector('[data-move-up]').addEventListener('click', () => {
        if (idx === 0) return;
        const temp = stagedSubtasks[idx - 1];
        stagedSubtasks[idx - 1] = stagedSubtasks[idx];
        stagedSubtasks[idx] = temp;
        renderSubtasks();
        renderPreview();
      });

      row.querySelector('[data-move-down]').addEventListener('click', () => {
        if (idx >= stagedSubtasks.length - 1) return;
        const temp = stagedSubtasks[idx + 1];
        stagedSubtasks[idx + 1] = stagedSubtasks[idx];
        stagedSubtasks[idx] = temp;
        renderSubtasks();
        renderPreview();
      });

      row.querySelector('[data-remove]').addEventListener('click', () => {
        stagedSubtasks.splice(idx, 1);
        renderSubtasks();
        renderPreview();
      });

      subtasksList.appendChild(row);
    });
  }

  /* ------------------------------------------------------------------------
     Pré-visualização ao Vivo
     ------------------------------------------------------------------------ */
  function renderPreview() {
    const title = taskTitleInput.value.trim() || 'Título da nova tarefa';
    const desc = taskDescInput.value.trim() || 'A descrição em Agrave Pro aparece logo abaixo do título.';
    const dateVal = taskDateInput.value || '2026-11-29';
    const timeVal = taskTimeInput.value || '11:00';
    const durationVal = taskDurationSelect.value || '1h';
    const blocked = taskBlockedToggle.checked;
    const isComposite = stagedSubtasks.length > 0;
    const doneSubs = stagedSubtasks.filter((s) => s.done).length;
    const percent = isComposite ? Math.round((doneSubs / stagedSubtasks.length) * 100) : 0;

    previewTypeBadge.textContent = isComposite
      ? `Composta (${stagedSubtasks.length} etapas)`
      : blocked
      ? 'Bloco reservado'
      : 'Tarefa simples';

    livePreviewCard.className = `live-timeline-preview${isComposite ? ' is-composite' : ''}`;

    const prioBadge = blocked
      ? '<span class="prio-pill prio-pill--blocked">RESERVADO</span>'
      : `<span class="prio-pill prio-pill--${escapeHtml(selectedPriority)}">${escapeHtml(PRIO_LABELS[selectedPriority])}</span>`;

    const subsHtml = isComposite
      ? `
        <div class="preview-subs">
          <div class="preview-sub-head">
            <span>${doneSubs}/${stagedSubtasks.length} subtarefas</span>
            <span>${percent}%</span>
          </div>
          ${stagedSubtasks
            .slice(0, 4)
            .map((s) => `<div class="preview-sub-row">${s.done ? '✓ ' : '○ '}${escapeHtml(s.title)}</div>`)
            .join('')}
          ${stagedSubtasks.length > 4 ? `<div class="preview-sub-row is-italic">+ ${stagedSubtasks.length - 4} etapa(s) adicionais</div>` : ''}
        </div>
      `
      : '';

    livePreviewCard.innerHTML = `
      <div class="preview-card-top">
        <span class="preview-time">${escapeHtml(timeVal)} | ${escapeHtml(durationVal)}</span>
        ${prioBadge}
      </div>
      <h3 class="preview-title font-outfit">${escapeHtml(title)}</h3>
      <p class="preview-desc font-agrave is-italic">${escapeHtml(desc)}</p>
      ${subsHtml}
    `;

    summaryDate.textContent = `${formatDateDisplay(dateVal)} às ${timeVal}`;
    summaryPrio.textContent = blocked ? 'Reservado' : PRIO_LABELS[selectedPriority];
    summarySubCount.textContent = isComposite
      ? `${stagedSubtasks.length} ${stagedSubtasks.length === 1 ? 'etapa' : 'etapas'} (${percent}% concluído)`
      : 'Nenhuma etapa';
  }

  /* ------------------------------------------------------------------------
     Salvar / Excluir Tarefa
     ------------------------------------------------------------------------ */
  function persistTask(goToTree) {
    const title = taskTitleInput.value.trim();
    if (!title) {
      titleError.hidden = false;
      taskTitleInput.focus();
      return;
    }
    titleError.hidden = true;

    const targetDate = taskDateInput.value || '2026-11-29';
    const taskId = editingTarget ? editingTarget.id : `t-${Date.now()}`;

    const newTaskObj = {
      id: taskId,
      time: taskTimeInput.value || '11:00',
      duration: taskDurationSelect.value || '1h',
      title,
      desc: taskDescInput.value.trim() || 'Tarefa cadastrada pela tela de criação',
      priority: selectedPriority,
      done: editingTarget ? editingTarget.done : false,
      blocked: taskBlockedToggle.checked,
      subtasks: stagedSubtasks.map((s) => ({
        id: s.id,
        title: s.title,
        done: Boolean(s.done),
        priority: s.priority || 'media'
      }))
    };

    if (editingTarget) {
      const oldList = tasksByDate[editingTarget.date] || [];
      tasksByDate[editingTarget.date] = oldList.filter((item) => item.id !== editingTarget.id);
      if (tasksByDate[editingTarget.date].length === 0) {
        delete tasksByDate[editingTarget.date];
      }
    }

    if (!Array.isArray(tasksByDate[targetDate])) {
      tasksByDate[targetDate] = [];
    }
    tasksByDate[targetDate].push(newTaskObj);
    tasksByDate[targetDate].sort((a, b) => (a.time || '').localeCompare(b.time || ''));

    saveTasksMap(tasksByDate);

    try {
      localStorage.setItem(SELECTED_TASK_KEY, JSON.stringify({ date: targetDate, id: taskId }));
    } catch {
      /* ignora */
    }

    if (goToTree) {
      window.location.href = `../07-detalhes-tarefa/index.html?date=${encodeURIComponent(targetDate)}&id=${encodeURIComponent(taskId)}`;
      return;
    }

    showToast(editingTarget ? 'Alterações salvas com sucesso.' : 'Nova tarefa salva na agenda.');
    setTimeout(() => {
      window.location.href = `../04-agenda/index.html?date=${encodeURIComponent(targetDate)}`;
    }, 500);
  }

  function handleDeleteEditingTask() {
    if (!editingTarget) return;
    const list = tasksByDate[editingTarget.date] || [];
    tasksByDate[editingTarget.date] = list.filter((item) => item.id !== editingTarget.id);
    if (tasksByDate[editingTarget.date].length === 0) {
      delete tasksByDate[editingTarget.date];
    }
    saveTasksMap(tasksByDate);
    window.location.href = '../05-gestao-tarefas/index.html';
  }

  /* ------------------------------------------------------------------------
     Modal Sheet (Vincular Tarefa Existente / Conta / Ajuda)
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

  function openLinkExistingTaskSheet() {
    const candidates = [];
    Object.keys(tasksByDate)
      .sort()
      .forEach((dateKey) => {
        (tasksByDate[dateKey] || []).forEach((task) => {
          if (editingTarget && editingTarget.id === task.id) return;
          candidates.push({ date: dateKey, task });
        });
      });

    const listHtml = candidates.length
      ? `
        <p class="font-agrave">Selecione uma tarefa da agenda para incorporá-la como subtarefa desta composição:</p>
        <div class="link-tasks-list">
          ${candidates
            .map(
              ({ date, task }) => `
              <button type="button" class="link-task-row" data-link-title="${escapeHtml(task.title)}" data-link-prio="${escapeHtml(task.priority || 'media')}" data-link-done="${task.done ? '1' : '0'}">
                <div>
                  <span class="link-task-title font-outfit">${escapeHtml(task.title)}</span>
                  <span class="link-task-meta">${escapeHtml(formatDateDisplay(date))} às ${escapeHtml(task.time || '09:00')}</span>
                </div>
                <span class="prio-pill prio-pill--${escapeHtml(task.priority || 'media')}">${escapeHtml(PRIO_LABELS[task.priority] || 'Média')}</span>
              </button>
            `
            )
            .join('')}
        </div>
      `
      : '<p class="font-agrave">Não há outras tarefas disponíveis para vincular no momento.</p>';

    openSheet(
      'COMPOSIÇÃO INTELIGENTE',
      'Vincular tarefa existente',
      listHtml,
      '<button type="button" class="pill-btn pill-btn-soft" id="closeLinkModalBtn">Fechar</button>'
    );

    infoSheetBody.querySelectorAll('.link-task-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        addSubtask(btn.dataset.linkTitle, btn.dataset.linkPrio, btn.dataset.linkDone === '1');
        closeSheet();
        showToast('Etapa vinculada à composição atual.');
        setTimeout(() => {
          saveToast.hidden = true;
        }, 2000);
      });
    });

    const closeBtn = document.getElementById('closeLinkModalBtn');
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
      'AJUDA DO CADASTRO',
      'Como criar tarefas compostas',
      `
        <p>Preencha título, data e nível de prioridade. Para dividir uma grande entrega em passos menores, adicione etapas no bloco <strong>Compor com subtarefas</strong>.</p>
        <p>Você também pode clicar em <strong>Salvar e abrir árvore</strong> para gerenciar toda a hierarquia na tela de Detalhes.</p>
      `,
      '<button type="button" class="pill-btn pill-btn-primary" id="sheetHelpOkBtn">Entendi</button>'
    );
    const okBtn = document.getElementById('sheetHelpOkBtn');
    if (okBtn) okBtn.addEventListener('click', closeSheet);
  }

  /* Eventos */
  priorityOptions.forEach((btn) => {
    btn.addEventListener('click', () => setPriority(btn.dataset.prio));
  });

  [taskTitleInput, taskDescInput, taskDateInput, taskTimeInput, taskDurationSelect, taskBlockedToggle].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', () => {
      if (el === taskTitleInput && taskTitleInput.value.trim()) titleError.hidden = true;
      renderPreview();
    });
    el.addEventListener('change', renderPreview);
  });

  addSubtaskBtn.addEventListener('click', () => {
    if (!newSubtaskInput.value.trim()) {
      newSubtaskInput.focus();
      return;
    }
    addSubtask(newSubtaskInput.value, newSubtaskPrio.value, false);
    newSubtaskInput.value = '';
    newSubtaskInput.focus();
  });

  newSubtaskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSubtaskBtn.click();
    }
  });

  openLinkTaskSheetBtn.addEventListener('click', openLinkExistingTaskSheet);

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    persistTask(false);
  });

  saveAndTreeBtn.addEventListener('click', () => {
    persistTask(true);
  });

  deleteTaskBtn.addEventListener('click', handleDeleteEditingTask);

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
  initFromUrl();
})();
