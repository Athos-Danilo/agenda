(() => {
  'use strict';

  const USER_KEY = 'tarefas_demo_user';
  const TASKS_KEY = 'tarefas_demo_tasks_v1';
  const PREFS_KEY = 'tarefas_user_prefs_v1';
  const CALENDAR_HIDDEN_KEY = 'tarefas_calendar_hidden';
  const SELECTED_TASK_KEY = 'tarefas_selected_task';
  const SELECTOR_HIDDEN_KEY = 'tarefas_selector_hidden';

  const DEFAULT_USER = {
    name: 'Ana Clara Ribeiro',
    email: 'ana.clara@gmail.com',
    initials: 'AC',
    focus: 'Trabalho e Projetos',
    bio: 'Organizando entregas compostas e prioridades diárias.',
    avatarUrl: '',
    avatarTheme: 'sapphire'
  };

  const DEFAULT_PREFS = {
    notifUrgent: true,
    notifMorning: true,
    notifComposite: true,
    notifDnd: false,
    notifLead: '15',
    notifSound: 'suave',
    defaultView: 'Agenda por Horários',
    weekStart: 'segunda',
    defaultDuration: '1h',
    hideCalendarByDefault: false,
    expandSubtasksByDefault: true
  };

  function computeInitials(name) {
    const parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return 'AC';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function loadUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email) {
          return {
            ...DEFAULT_USER,
            ...parsed,
            initials: parsed.initials || computeInitials(parsed.name || DEFAULT_USER.name)
          };
        }
      }
    } catch {
      /* mantém padrão */
    }
    return { ...DEFAULT_USER };
  }

  function loadPrefs() {
    let base = { ...DEFAULT_PREFS };
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        base = { ...base, ...JSON.parse(raw) };
      }
      if (localStorage.getItem(CALENDAR_HIDDEN_KEY) === '1') {
        base.hideCalendarByDefault = true;
      }
    } catch {
      /* mantém padrão */
    }
    return base;
  }

  const DEFAULT_TASKS = {
    '2026-11-27': [
      { id: 't-27-1', time: '09:00', duration: '1h', title: 'Alinhamento semanal de produto', desc: 'Revisão das metas e prioridades da semana', priority: 'alta', done: true, blocked: false, subtasks: [] },
      { id: 't-27-2', time: '14:30', duration: '2h', title: 'Apresentação de resultados', desc: 'Tarefa composta em 3 entregas sequenciais', priority: 'urgente', done: false, blocked: false, subtasks: [{ id: 's-27-1', title: 'Consolidar indicadores de novembro', done: true }, { id: 's-27-2', title: 'Revisar resumo executivo', done: true }, { id: 's-27-3', title: 'Enviar material para equipe', done: false }] }
    ],
    '2026-11-28': [
      { id: 't-28-1', time: '10:00', duration: '45min', title: 'Organizar pendências do mês', desc: 'Classificar tarefas por prioridade e prazo', priority: 'media', done: true, blocked: false, subtasks: [] },
      { id: 't-28-2', time: '16:00', duration: '1h 30m', title: 'Planejamento financeiro mensal', desc: 'Fechamento de faturas e metas', priority: 'alta', done: false, blocked: false, subtasks: [{ id: 's-28-1', title: 'Conferir despesas fixas', done: true }, { id: 's-28-2', title: 'Atualizar reserva mensal', done: false }] }
    ],
    '2026-11-29': [
      { id: 't-29-1', time: '08:30', duration: '1h', title: 'Revisão matinal da agenda', desc: 'Confirmar prioridades e horários do domingo', priority: 'media', done: true, blocked: false, subtasks: [] },
      { id: 't-29-2', time: '10:00', duration: '2h', title: 'Lançamento da versão 2.0', desc: 'Entrega composta por 3 etapas conectadas', priority: 'urgente', done: false, blocked: false, subtasks: [{ id: 's-29-1', title: 'Validar login e cadastro com Google', done: true }, { id: 's-29-2', title: 'Testar layout responsivo no celular', done: true }, { id: 's-29-3', title: 'Publicar notas da versão', done: false }] },
      { id: 't-29-3', time: '12:00', duration: '1h 30m', title: 'Horário reservado para almoço e descanso', desc: 'Bloco protegido sem agendamentos', priority: 'baixa', done: false, blocked: true, subtasks: [] },
      { id: 't-29-4', time: '14:30', duration: '1h 30m', title: 'Estruturar módulo de tarefas compostas', desc: 'Hierarquia de subtarefas e cálculo automático de progresso', priority: 'alta', done: false, blocked: false, subtasks: [{ id: 's-29-4', title: 'Definir modelo de árvore de tarefas', done: true }, { id: 's-29-5', title: 'Integrar barra de progresso na linha do tempo', done: false }] },
      { id: 't-29-5', time: '17:30', duration: '45min', title: 'Leitura e revisão leve da semana', desc: 'Preparar prioridades para segunda-feira', priority: 'baixa', done: false, blocked: false, subtasks: [] }
    ],
    '2026-11-30': [
      { id: 't-30-1', time: '09:00', duration: '1h 15m', title: 'Abertura da semana de dezembro', desc: 'Distribuir entregas críticas por prioridade', priority: 'urgente', done: false, blocked: false, subtasks: [{ id: 's-30-1', title: 'Revisar tarefas urgentes', done: false }, { id: 's-30-2', title: 'Reservar blocos de foco na agenda', done: false }] },
      { id: 't-30-2', time: '15:00', duration: '1h', title: 'Reunião de acompanhamento', desc: 'Alinhar calendário com parceiros', priority: 'media', done: false, blocked: false, subtasks: [] }
    ]
  };

  function loadTasksMap() {
    try {
      const raw = localStorage.getItem(TASKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      /* ignora */
    }
    return JSON.parse(JSON.stringify(DEFAULT_TASKS));
  }

  let userState = loadUser();
  let prefsState = loadPrefs();

  /* Referências DOM */
  const mobileUserAvatar = document.getElementById('mobileUserAvatar');
  const desktopUserAvatar = document.getElementById('desktopUserAvatar');
  const desktopUserName = document.getElementById('desktopUserName');

  const profilePhotoPreview = document.getElementById('profilePhotoPreview');
  const avatarFileInput = document.getElementById('avatarFileInput');
  const removePhotoBtn = document.getElementById('removePhotoBtn');
  const avatarPresetBtns = document.querySelectorAll('.avatar-preset-btn');

  const profileNameInput = document.getElementById('profileNameInput');
  const profileFocusSelect = document.getElementById('profileFocusSelect');
  const profileEmailInput = document.getElementById('profileEmailInput');
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const profileBioInput = document.getElementById('profileBioInput');

  const notifUrgentToggle = document.getElementById('notifUrgentToggle');
  const notifMorningToggle = document.getElementById('notifMorningToggle');
  const notifCompositeToggle = document.getElementById('notifCompositeToggle');
  const notifDndToggle = document.getElementById('notifDndToggle');
  const notifLeadSelect = document.getElementById('notifLeadSelect');
  const notifSoundSelect = document.getElementById('notifSoundSelect');

  const prefDefaultViewSelect = document.getElementById('prefDefaultViewSelect');
  const prefWeekStartSelect = document.getElementById('prefWeekStartSelect');
  const prefDurationSelect = document.getElementById('prefDurationSelect');
  const prefHideCalendarToggle = document.getElementById('prefHideCalendarToggle');
  const prefExpandSubsToggle = document.getElementById('prefExpandSubsToggle');

  const sideAvatarPreview = document.getElementById('sideAvatarPreview');
  const sideNamePreview = document.getElementById('sideNamePreview');
  const sideEmailPreview = document.getElementById('sideEmailPreview');
  const sideFocusPreview = document.getElementById('sideFocusPreview');
  const sideBioPreview = document.getElementById('sideBioPreview');

  const statTotalTasks = document.getElementById('statTotalTasks');
  const statComposites = document.getElementById('statComposites');
  const statDoneTasks = document.getElementById('statDoneTasks');

  const saveProfileTopBtn = document.getElementById('saveProfileTopBtn');
  const saveProfileSideBtn = document.getElementById('saveProfileSideBtn');
  const exportJsonBtn = document.getElementById('exportJsonBtn');
  const restoreDemoBtn = document.getElementById('restoreDemoBtn');
  const openDeleteAccountModalBtn = document.getElementById('openDeleteAccountModalBtn');
  const sidebarHelpBtn = document.getElementById('sidebarHelpBtn');
  const mobileUserBtn = document.getElementById('mobileUserBtn');
  const profileToast = document.getElementById('profileToast');

  const deleteAccountSheet = document.getElementById('deleteAccountSheet');
  const closeDeleteModalBtn = document.getElementById('closeDeleteModalBtn');
  const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
  const confirmDeleteInput = document.getElementById('confirmDeleteInput');
  const confirmDeleteError = document.getElementById('confirmDeleteError');
  const deleteModalEmail = document.getElementById('deleteModalEmail');

  const infoSheet = document.getElementById('infoSheet');
  const closeInfoSheetBtn = document.getElementById('closeInfoSheetBtn');
  const infoSheetKicker = document.getElementById('infoSheetKicker');
  const infoSheetTitle = document.getElementById('infoSheetTitle');
  const infoSheetBody = document.getElementById('infoSheetBody');
  const infoSheetActions = document.getElementById('infoSheetActions');

  let toastTimer = null;

  function showToast(msg) {
    if (toastTimer) clearTimeout(toastTimer);
    profileToast.textContent = msg;
    profileToast.hidden = false;
    toastTimer = setTimeout(() => {
      profileToast.hidden = true;
    }, 2600);
  }

  function applyAvatarElement(el, user) {
    if (!el) return;
    const themes = ['avatar-theme--sapphire', 'avatar-theme--graphite', 'avatar-theme--silver', 'avatar-theme--soft-blue'];
    el.classList.remove(...themes);
    el.classList.add(`avatar-theme--${user.avatarTheme || 'sapphire'}`);

    if (user.avatarUrl) {
      el.innerHTML = '';
      const img = document.createElement('img');
      img.src = user.avatarUrl;
      img.alt = `Foto de ${user.name}`;
      el.appendChild(img);
    } else {
      el.textContent = user.initials || computeInitials(user.name);
    }
  }

  function renderProfileUI() {
    userState.initials = computeInitials(userState.name);

    applyAvatarElement(profilePhotoPreview, userState);
    applyAvatarElement(sideAvatarPreview, userState);
    applyAvatarElement(desktopUserAvatar, userState);
    applyAvatarElement(mobileUserAvatar, userState);

    removePhotoBtn.hidden = !userState.avatarUrl;

    avatarPresetBtns.forEach((btn) => {
      btn.classList.toggle('is-selected', !userState.avatarUrl && btn.dataset.avatarTheme === (userState.avatarTheme || 'sapphire'));
    });

    if (desktopUserName) desktopUserName.textContent = userState.name;
    if (sideNamePreview) sideNamePreview.textContent = userState.name;
    if (sideEmailPreview) sideEmailPreview.textContent = userState.email;
    if (sideFocusPreview) sideFocusPreview.textContent = userState.focus;
    if (sideBioPreview) {
      sideBioPreview.textContent = userState.bio || 'Organizando entregas compostas e prioridades diárias.';
    }
    if (deleteModalEmail) deleteModalEmail.textContent = userState.email;
  }

  function populateFormInputs() {
    profileNameInput.value = userState.name || '';
    profileEmailInput.value = userState.email || '';
    profileFocusSelect.value = userState.focus || 'Trabalho e Projetos';
    profileBioInput.value = userState.bio || '';

    notifUrgentToggle.checked = Boolean(prefsState.notifUrgent);
    notifMorningToggle.checked = Boolean(prefsState.notifMorning);
    notifCompositeToggle.checked = Boolean(prefsState.notifComposite);
    notifDndToggle.checked = Boolean(prefsState.notifDnd);
    notifLeadSelect.value = String(prefsState.notifLead || '15');
    notifSoundSelect.value = prefsState.notifSound || 'suave';

    prefDefaultViewSelect.value = prefsState.defaultView || 'Agenda por Horários';
    prefWeekStartSelect.value = prefsState.weekStart || 'segunda';
    prefDurationSelect.value = prefsState.defaultDuration || '1h';
    prefHideCalendarToggle.checked = Boolean(prefsState.hideCalendarByDefault);
    prefExpandSubsToggle.checked = Boolean(prefsState.expandSubtasksByDefault);
  }

  function renderTaskStats() {
    const map = loadTasksMap();
    let total = 0;
    let composites = 0;
    let done = 0;

    Object.keys(map).forEach((dateKey) => {
      const list = Array.isArray(map[dateKey]) ? map[dateKey] : [];
      list.forEach((t) => {
        total += 1;
        if (t.done) done += 1;
        if (Array.isArray(t.subtasks) && t.subtasks.length > 0) composites += 1;
      });
    });

    statTotalTasks.textContent = String(total);
    statComposites.textContent = String(composites);
    statDoneTasks.textContent = String(done);
  }

  function saveAllSettings(silent = false) {
    const nextName = profileNameInput.value.trim() || DEFAULT_USER.name;
    userState.name = nextName;
    userState.initials = computeInitials(nextName);
    userState.focus = profileFocusSelect.value || DEFAULT_USER.focus;
    userState.bio = profileBioInput.value.trim();

    prefsState = {
      notifUrgent: notifUrgentToggle.checked,
      notifMorning: notifMorningToggle.checked,
      notifComposite: notifCompositeToggle.checked,
      notifDnd: notifDndToggle.checked,
      notifLead: notifLeadSelect.value,
      notifSound: notifSoundSelect.value,
      defaultView: prefDefaultViewSelect.value,
      weekStart: prefWeekStartSelect.value,
      defaultDuration: prefDurationSelect.value,
      hideCalendarByDefault: prefHideCalendarToggle.checked,
      expandSubtasksByDefault: prefExpandSubsToggle.checked
    };

    try {
      localStorage.setItem(USER_KEY, JSON.stringify(userState));
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefsState));
      localStorage.setItem(CALENDAR_HIDDEN_KEY, prefsState.hideCalendarByDefault ? '1' : '0');
    } catch {
      /* ignora erro de armazenamento */
    }

    renderProfileUI();
    if (!silent) {
      showToast('Configurações de perfil salvas.');
    }
  }

  /* ------------------------------------------------------------------------
     Upload de Foto / Avatares
     ------------------------------------------------------------------------ */
  avatarFileInput.addEventListener('change', () => {
    const file = avatarFileInput.files && avatarFileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        userState.avatarUrl = reader.result;
        saveAllSettings(true);
        showToast('Foto de perfil atualizada.');
      }
    };
    reader.readAsDataURL(file);
  });

  removePhotoBtn.addEventListener('click', () => {
    userState.avatarUrl = '';
    avatarFileInput.value = '';
    saveAllSettings(true);
    showToast('Foto removida; iniciais restauradas.');
  });

  avatarPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      userState.avatarUrl = '';
      userState.avatarTheme = btn.dataset.avatarTheme || 'sapphire';
      saveAllSettings(true);
      showToast('Estilo do avatar atualizado.');
    });
  });

  /* ------------------------------------------------------------------------
     Inputs em Tempo Real + Salvamento
     ------------------------------------------------------------------------ */
  [profileNameInput, profileFocusSelect, profileBioInput].forEach((el) => {
    el.addEventListener('input', () => {
      userState.name = profileNameInput.value.trim() || DEFAULT_USER.name;
      userState.focus = profileFocusSelect.value;
      userState.bio = profileBioInput.value.trim();
      renderProfileUI();
    });
    el.addEventListener('change', () => saveAllSettings(true));
  });

  [
    notifUrgentToggle,
    notifMorningToggle,
    notifCompositeToggle,
    notifDndToggle,
    notifLeadSelect,
    notifSoundSelect,
    prefDefaultViewSelect,
    prefWeekStartSelect,
    prefDurationSelect,
    prefHideCalendarToggle,
    prefExpandSubsToggle
  ].forEach((el) => {
    el.addEventListener('change', () => {
      saveAllSettings(true);
      showToast('Preferência atualizada.');
    });
  });

  saveProfileTopBtn.addEventListener('click', () => saveAllSettings(false));
  saveProfileSideBtn.addEventListener('click', () => saveAllSettings(false));

  copyEmailBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(userState.email);
      }
      showToast('E-mail copiado para a área de transferência.');
    } catch {
      showToast(`E-mail conectado: ${userState.email}`);
    }
  });

  if (mobileUserBtn) {
    mobileUserBtn.addEventListener('click', () => {
      avatarFileInput.click();
    });
  }

  /* ------------------------------------------------------------------------
     Backup JSON e Restauração
     ------------------------------------------------------------------------ */
  exportJsonBtn.addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        name: userState.name,
        email: userState.email,
        focus: userState.focus
      },
      preferences: prefsState,
      tasksByDate: loadTasksMap()
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tarefas-backup.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Backup em JSON exportado.');
  });

  function openInfoSheet(kicker, title, htmlBody, actionsHtml) {
    infoSheetKicker.textContent = kicker;
    infoSheetTitle.textContent = title;
    infoSheetBody.innerHTML = htmlBody;
    infoSheetActions.innerHTML = actionsHtml || '';
    infoSheet.hidden = false;
    infoSheet.setAttribute('aria-hidden', 'false');
  }

  function closeInfoSheet() {
    infoSheet.hidden = true;
    infoSheet.setAttribute('aria-hidden', 'true');
  }

  restoreDemoBtn.addEventListener('click', () => {
    openInfoSheet(
      'RESTAURAR DADOS INICIAIS',
      'Recarregar tarefas de exemplo?',
      '<p>As tarefas atuais serão substituídas pelos compromissos de demonstração ao abrir a Agenda ou Gestão, mantendo seu perfil conectado.</p>',
      `
        <button type="button" class="pill-btn pill-btn-soft" id="cancelRestoreBtn">Cancelar</button>
        <button type="button" class="pill-btn pill-btn-primary" id="confirmRestoreBtn">Restaurar agora</button>
      `
    );

    document.getElementById('cancelRestoreBtn').addEventListener('click', closeInfoSheet);
    document.getElementById('confirmRestoreBtn').addEventListener('click', () => {
      try {
        localStorage.removeItem(TASKS_KEY);
        localStorage.removeItem(SELECTED_TASK_KEY);
      } catch {
        /* ignora */
      }
      closeInfoSheet();
      renderTaskStats();
      showToast('Exemplos prontos para recarregar na Agenda.');
    });
  });

  sidebarHelpBtn.addEventListener('click', () => {
    openInfoSheet(
      'CENTRAL DE AJUDA',
      'Sobre as configurações de perfil',
      '<p>Aqui você altera sua foto, nome exibido, regras de notificação e preferências da agenda. Tudo fica sincronizado entre as telas do aplicativo.</p>',
      '<button type="button" class="pill-btn pill-btn-primary" id="helpCloseOkBtn">Entendi</button>'
    );
    document.getElementById('helpCloseOkBtn').addEventListener('click', closeInfoSheet);
  });

  /* ------------------------------------------------------------------------
     Modal de Exclusão Permanente da Conta
     ------------------------------------------------------------------------ */
  function openDeleteModal() {
    confirmDeleteInput.value = '';
    confirmDeleteError.hidden = true;
    deleteAccountSheet.hidden = false;
    deleteAccountSheet.setAttribute('aria-hidden', 'false');
    setTimeout(() => confirmDeleteInput.focus(), 60);
  }

  function closeDeleteModal() {
    deleteAccountSheet.hidden = true;
    deleteAccountSheet.setAttribute('aria-hidden', 'true');
  }

  openDeleteAccountModalBtn.addEventListener('click', openDeleteModal);
  closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
  cancelDeleteBtn.addEventListener('click', closeDeleteModal);

  deleteAccountSheet.addEventListener('click', (e) => {
    if (e.target === deleteAccountSheet) closeDeleteModal();
  });

  confirmDeleteBtn.addEventListener('click', () => {
    if (confirmDeleteInput.value.trim() !== 'APAGAR') {
      confirmDeleteError.hidden = false;
      confirmDeleteInput.focus();
      return;
    }

    try {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TASKS_KEY);
      localStorage.removeItem(PREFS_KEY);
      localStorage.removeItem(CALENDAR_HIDDEN_KEY);
      localStorage.removeItem(SELECTED_TASK_KEY);
      localStorage.removeItem(SELECTOR_HIDDEN_KEY);
    } catch {
      /* ignora */
    }

    closeDeleteModal();
    openInfoSheet(
      'CONTA REMOVIDA',
      'Conta apagada com sucesso',
      '<p>Seus dados locais e o vínculo Google foram removidos deste navegador. Redirecionando para a tela inicial...</p>',
      '<a href="../01-boas-vindas/index.html" class="pill-btn pill-btn-primary">Ir para início agora</a>'
    );

    setTimeout(() => {
      window.location.href = '../01-boas-vindas/index.html';
    }, 1100);
  });

  closeInfoSheetBtn.addEventListener('click', closeInfoSheet);
  infoSheet.addEventListener('click', (e) => {
    if (e.target === infoSheet) closeInfoSheet();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!deleteAccountSheet.hidden) closeDeleteModal();
      if (!infoSheet.hidden) closeInfoSheet();
    }
  });

  /* Inicialização */
  populateFormInputs();
  renderProfileUI();
  renderTaskStats();
})();
