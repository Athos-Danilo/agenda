(() => {
  'use strict';

  /* Mantém consistência sutil caso o usuário tenha alternado para Luz de Porcelana na Tela 01 */
  try {
    const bgIdx = Number(localStorage.getItem('tarefas_preview_bg_idx'));
    if (bgIdx === 1) {
      document.body.classList.remove('bg-grid');
      document.body.classList.add('bg-porcelain');
    }
  } catch {
    /* mantém bg-grid padrão */
  }

  /* Referências DOM */
  const stepIndicator1 = document.getElementById('stepIndicator1');
  const stepIndicator2 = document.getElementById('stepIndicator2');

  const viewStep1 = document.getElementById('signupStep1');
  const viewLoading = document.getElementById('signupLoading');
  const viewStep2 = document.getElementById('signupStep2');
  const viewSuccess = document.getElementById('signupSuccess');

  const primaryGoogleSignupBtn = document.getElementById('primaryGoogleSignupBtn');
  const accountRows = document.querySelectorAll('.account-row[data-signup-email]');
  const customEmailToggleBtn = document.getElementById('customEmailToggleBtn');
  const customSignupForm = document.getElementById('customSignupForm');
  const customSignupEmail = document.getElementById('customSignupEmail');
  const customSignupError = document.getElementById('customSignupError');

  const termsCheckbox = document.getElementById('termsCheckbox');
  const termsError = document.getElementById('termsError');

  const signupLoadingNote = document.getElementById('signupLoadingNote');
  const step2Avatar = document.getElementById('step2Avatar');
  const step2Name = document.getElementById('step2Name');
  const step2Email = document.getElementById('step2Email');

  const onboardingForm = document.getElementById('onboardingForm');
  const displayNameInput = document.getElementById('displayNameInput');
  const focusChips = document.querySelectorAll('[data-focus-choice]');
  const viewOptions = document.querySelectorAll('[data-view-choice]');
  const backToStep1Btn = document.getElementById('backToStep1Btn');

  const finalAvatar = document.getElementById('finalAvatar');
  const finalName = document.getElementById('finalName');
  const finalEmail = document.getElementById('finalEmail');
  const finalFocus = document.getElementById('finalFocus');
  const finalView = document.getElementById('finalView');
  const goToAgendaBtn = document.getElementById('goToAgendaBtn');
  const editPreferencesBtn = document.getElementById('editPreferencesBtn');

  const infoSheet = document.getElementById('infoSheet');
  const infoSheetClose = document.getElementById('infoSheetClose');
  const infoSheetConfirm = document.getElementById('infoSheetConfirm');
  const infoSheetKicker = document.getElementById('infoSheetKicker');
  const infoSheetTitle = document.getElementById('infoSheetTitle');
  const infoSheetDesc = document.getElementById('infoSheetDesc');
  const mobileHelpBtn = document.getElementById('mobileHelpBtn');

  const signupState = {
    name: 'Beatriz Oliveira',
    email: 'beatriz.oliveira@gmail.com',
    initials: 'BO',
    focus: 'Pessoal e Rotina',
    defaultView: 'Agenda por Horários'
  };

  let loadingTimer = null;

  function setActiveView(viewName) {
    if (viewStep1) viewStep1.hidden = viewName !== 'step1';
    if (viewLoading) viewLoading.hidden = viewName !== 'loading';
    if (viewStep2) viewStep2.hidden = viewName !== 'step2';
    if (viewSuccess) viewSuccess.hidden = viewName !== 'success';

    if (stepIndicator1 && stepIndicator2) {
      stepIndicator1.classList.remove('is-active', 'is-done');
      stepIndicator2.classList.remove('is-active', 'is-done');

      if (viewName === 'step1' || viewName === 'loading') {
        stepIndicator1.classList.add('is-active');
      } else if (viewName === 'step2') {
        stepIndicator1.classList.add('is-done');
        stepIndicator2.classList.add('is-active');
      } else if (viewName === 'success') {
        stepIndicator1.classList.add('is-done');
        stepIndicator2.classList.add('is-done');
      }
    }
  }

  function deriveNameFromEmail(email) {
    const local = email.split('@')[0] || 'Novo Usuário';
    const parts = local
      .replace(/[._-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (parts.length === 0) return { name: 'Novo Usuário', initials: 'NU' };

    const formatted = parts
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
      .join(' ');
    const initials = parts
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('');

    return { name: formatted, initials: initials || 'NU' };
  }

  function validateTerms() {
    if (termsCheckbox && !termsCheckbox.checked) {
      if (termsError) termsError.hidden = false;
      return false;
    }
    if (termsError) termsError.hidden = true;
    return true;
  }

  function connectGoogleAccount({ name, email, initials }) {
    if (!validateTerms()) return;
    if (loadingTimer) clearTimeout(loadingTimer);

    signupState.name = name;
    signupState.email = email;
    signupState.initials = initials;

    if (signupLoadingNote) {
      signupLoadingNote.textContent = `Conectando ${email} via Google OAuth 2.0...`;
    }
    setActiveView('loading');

    loadingTimer = window.setTimeout(() => {
      if (step2Avatar) step2Avatar.textContent = signupState.initials;
      if (step2Name) step2Name.textContent = signupState.name;
      if (step2Email) step2Email.textContent = signupState.email;
      if (displayNameInput) displayNameInput.value = signupState.name;

      setActiveView('step2');
    }, 760);
  }

  if (termsCheckbox) {
    termsCheckbox.addEventListener('change', () => {
      if (termsCheckbox.checked && termsError) {
        termsError.hidden = true;
      }
    });
  }

  if (primaryGoogleSignupBtn) {
    primaryGoogleSignupBtn.addEventListener('click', () => {
      connectGoogleAccount({
        name: 'Beatriz Oliveira',
        email: 'beatriz.oliveira@gmail.com',
        initials: 'BO'
      });
    });
  }

  accountRows.forEach((row) => {
    row.addEventListener('click', () => {
      const name = row.getAttribute('data-signup-account') || 'Novo Perfil';
      const email = row.getAttribute('data-signup-email') || 'novo@gmail.com';
      const initials = row.getAttribute('data-signup-initials') || 'NP';
      connectGoogleAccount({ name, email, initials });
    });
  });

  if (customEmailToggleBtn && customSignupForm) {
    customEmailToggleBtn.addEventListener('click', () => {
      const willOpen = customSignupForm.hidden;
      customSignupForm.hidden = !willOpen;
      if (customSignupError) customSignupError.hidden = true;
      if (willOpen && customSignupEmail) customSignupEmail.focus();
    });
  }

  if (customSignupForm && customSignupEmail) {
    customSignupForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = customSignupEmail.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        if (customSignupError) customSignupError.hidden = false;
        customSignupEmail.focus();
        return;
      }

      if (customSignupError) customSignupError.hidden = true;
      const derived = deriveNameFromEmail(email);
      connectGoogleAccount({
        name: derived.name,
        email,
        initials: derived.initials
      });
    });
  }

  /* Seleção de Foco e Visão na Etapa 2 */
  focusChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.getAttribute('data-focus-choice');
      if (!val) return;
      signupState.focus = val;
      focusChips.forEach((c) => c.classList.toggle('is-selected', c === chip));
    });
  });

  viewOptions.forEach((opt) => {
    opt.addEventListener('click', () => {
      const val = opt.getAttribute('data-view-choice');
      if (!val) return;
      signupState.defaultView = val;
      viewOptions.forEach((o) => o.classList.toggle('is-selected', o === opt));
    });
  });

  if (backToStep1Btn) {
    backToStep1Btn.addEventListener('click', () => {
      setActiveView('step1');
    });
  }

  if (onboardingForm) {
    onboardingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const typedName = displayNameInput ? displayNameInput.value.trim() : '';
      if (typedName) {
        signupState.name = typedName;
        const parts = typedName.split(/\s+/).filter(Boolean);
        signupState.initials = parts
          .slice(0, 2)
          .map((p) => p.charAt(0).toUpperCase())
          .join('') || signupState.initials;
      }

      if (finalAvatar) finalAvatar.textContent = signupState.initials;
      if (finalName) finalName.textContent = signupState.name;
      if (finalEmail) finalEmail.textContent = signupState.email;
      if (finalFocus) finalFocus.textContent = signupState.focus;
      if (finalView) finalView.textContent = signupState.defaultView;

      try {
        localStorage.setItem(
          'tarefas_demo_user',
          JSON.stringify({
            name: signupState.name,
            email: signupState.email,
            initials: signupState.initials,
            focus: signupState.focus,
            defaultView: signupState.defaultView
          })
        );
      } catch {
        /* ignora erro de localStorage */
      }

      setActiveView('success');
    });
  }

  if (editPreferencesBtn) {
    editPreferencesBtn.addEventListener('click', () => {
      setActiveView('step2');
    });
  }

  /* Sheet informativo (Termos, Privacidade, Ajuda e Próxima Tela 04-agenda) */
  function openInfoSheet({ kicker, title, desc }) {
    if (!infoSheet) return;
    if (infoSheetKicker) infoSheetKicker.textContent = kicker;
    if (infoSheetTitle) infoSheetTitle.textContent = title;
    if (infoSheetDesc) infoSheetDesc.textContent = desc;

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

  const DOC_COPY = {
    termos: {
      kicker: 'DOCUMENTO · TERMOS DE USO',
      title: 'Termos de Uso do Tarefas',
      desc: 'Protótipo de criação de conta via Google OAuth. Seus compromissos, prioridades e subtarefas ficam vinculados ao seu perfil para uso pessoal ou profissional.'
    },
    privacidade: {
      kicker: 'DOCUMENTO · PRIVACIDADE',
      title: 'Política de Privacidade',
      desc: 'Importamos apenas nome, e-mail e foto do perfil Google com o seu consentimento explícito. Nenhuma senha é armazenada no Tarefas.'
    }
  };

  document.querySelectorAll('[data-open-doc]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const docKey = btn.getAttribute('data-open-doc');
      if (docKey && DOC_COPY[docKey]) {
        openInfoSheet(DOC_COPY[docKey]);
      }
    });
  });

  if (mobileHelpBtn) {
    mobileHelpBtn.addEventListener('click', () => {
      openInfoSheet({
        kicker: 'AJUDA · CRIAR CONTA',
        title: 'Primeiro acesso com Google',
        desc: 'Clique em Criar conta com Google ou selecione um perfil para avançar para a etapa de personalização da sua agenda.'
      });
    });
  }

  /* Botão Abrir minha Agenda agora navega direto para ../04-agenda/index.html */

  if (infoSheetClose) infoSheetClose.addEventListener('click', closeInfoSheet);
  if (infoSheetConfirm) infoSheetConfirm.addEventListener('click', closeInfoSheet);
  if (infoSheet) {
    infoSheet.addEventListener('click', (event) => {
      if (event.target === infoSheet) closeInfoSheet();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && infoSheet && !infoSheet.hidden) {
      closeInfoSheet();
    }
  });
})();
