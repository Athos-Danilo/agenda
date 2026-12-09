(() => {
  'use strict';

  /* Mantém consistência sutil se o usuário testou Luz de Porcelana na Tela 01 */
  try {
    const bgIdx = Number(localStorage.getItem('tarefas_preview_bg_idx'));
    if (bgIdx === 1) {
      document.body.classList.remove('bg-grid');
      document.body.classList.add('bg-porcelain');
    }
  } catch {
    /* mantém bg-grid padrão */
  }

  /* Referências dos 3 estados do cartão de Login */
  const viewDefault = document.getElementById('loginViewDefault');
  const viewLoading = document.getElementById('loginViewLoading');
  const viewSuccess = document.getElementById('loginViewSuccess');

  const primaryGoogleLoginBtn = document.getElementById('primaryGoogleLoginBtn');
  const accountRows = document.querySelectorAll('.account-row[data-account-email]');
  const otherAccountToggleBtn = document.getElementById('otherAccountToggleBtn');
  const otherAccountForm = document.getElementById('otherAccountForm');
  const otherEmailInput = document.getElementById('otherEmailInput');
  const otherEmailError = document.getElementById('otherEmailError');
  const keepSignedToggle = document.getElementById('keepSignedToggle');

  const loadingAccountNote = document.getElementById('loadingAccountNote');
  const connectedAvatar = document.getElementById('connectedAvatar');
  const connectedName = document.getElementById('connectedName');
  const connectedEmail = document.getElementById('connectedEmail');
  const switchAccountBtn = document.getElementById('switchAccountBtn');

  /* Sheet de ajuda e avisos de próximas telas */
  const infoSheet = document.getElementById('infoSheet');
  const infoSheetClose = document.getElementById('infoSheetClose');
  const infoSheetConfirm = document.getElementById('infoSheetConfirm');
  const infoSheetKicker = document.getElementById('infoSheetKicker');
  const infoSheetTitle = document.getElementById('infoSheetTitle');
  const infoSheetDesc = document.getElementById('infoSheetDesc');
  const openHelpSheetBtn = document.getElementById('openHelpSheetBtn');
  const mobileHelpBtn = document.getElementById('mobileHelpBtn');

  let authTimer = null;

  function setCardView(viewName) {
    if (viewDefault) viewDefault.hidden = viewName !== 'default';
    if (viewLoading) viewLoading.hidden = viewName !== 'loading';
    if (viewSuccess) viewSuccess.hidden = viewName !== 'success';
  }

  function deriveNameFromEmail(email) {
    const local = email.split('@')[0] || 'Usuário Google';
    const parts = local
      .replace(/[._-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (parts.length === 0) return { name: 'Usuário Google', initials: 'UG' };

    const formatted = parts
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');
    const initials = parts
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');

    return { name: formatted, initials: initials || 'UG' };
  }

  function startGoogleLogin({ name, email, initials }) {
    if (authTimer) clearTimeout(authTimer);

    if (loadingAccountNote) {
      loadingAccountNote.textContent = `Validando credenciais seguras de ${email}...`;
    }
    setCardView('loading');

    authTimer = window.setTimeout(() => {
      if (connectedAvatar) connectedAvatar.textContent = initials;
      if (connectedName) connectedName.textContent = name;
      if (connectedEmail) connectedEmail.textContent = email;

      try {
        localStorage.setItem(
          'tarefas_demo_user',
          JSON.stringify({
            name,
            email,
            initials,
            keepSigned: Boolean(keepSignedToggle && keepSignedToggle.checked)
          })
        );
      } catch {
        /* ignora se localStorage estiver bloqueado */
      }

      setCardView('success');
    }, 760);
  }

  if (primaryGoogleLoginBtn) {
    primaryGoogleLoginBtn.addEventListener('click', () => {
      startGoogleLogin({
        name: 'Ana Clara Ribeiro',
        email: 'ana.clara@gmail.com',
        initials: 'AC'
      });
    });
  }

  accountRows.forEach((row) => {
    row.addEventListener('click', () => {
      const name = row.getAttribute('data-account-name') || 'Conta Google';
      const email = row.getAttribute('data-account-email') || 'usuario@gmail.com';
      const initials = row.getAttribute('data-account-initials') || 'CG';
      startGoogleLogin({ name, email, initials });
    });
  });

  if (otherAccountToggleBtn && otherAccountForm) {
    otherAccountToggleBtn.addEventListener('click', () => {
      const willOpen = otherAccountForm.hidden;
      otherAccountForm.hidden = !willOpen;
      if (otherEmailError) otherEmailError.hidden = true;
      if (willOpen && otherEmailInput) {
        otherEmailInput.focus();
      }
    });
  }

  if (otherAccountForm && otherEmailInput) {
    otherAccountForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = otherEmailInput.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        if (otherEmailError) otherEmailError.hidden = false;
        otherEmailInput.focus();
        return;
      }

      if (otherEmailError) otherEmailError.hidden = true;
      const derived = deriveNameFromEmail(email);
      startGoogleLogin({
        name: derived.name,
        email,
        initials: derived.initials
      });
    });
  }

  if (switchAccountBtn) {
    switchAccountBtn.addEventListener('click', () => {
      if (authTimer) clearTimeout(authTimer);
      setCardView('default');
    });
  }

  /* Sheet informativo (Ajuda e próximas telas ainda não criadas) */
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

  const HELP_CONTENT = {
    kicker: 'AJUDA · LOGIN GOOGLE',
    title: 'Acesso com Conta Google',
    desc: 'O Tarefas usa apenas autenticação oficial do Google, sem exigir criação de senha separada. Selecione uma conta recente, informe outro e-mail Google ou clique em Continuar com Google para simular o acesso.'
  };

  if (openHelpSheetBtn) {
    openHelpSheetBtn.addEventListener('click', () => openInfoSheet(HELP_CONTENT));
  }
  if (mobileHelpBtn) {
    mobileHelpBtn.addEventListener('click', () => openInfoSheet(HELP_CONTENT));
  }

  /* Links futuros ainda não criados (atualmente todos 01..04 já estão ativos) */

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
