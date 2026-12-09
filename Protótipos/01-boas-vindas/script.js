(() => {
  'use strict';

  /* Seletor temporário dos 5 fundos minimalistas */
  const BACKGROUNDS = [
    { className: 'bg-grid', label: '1/5 · Grade Arquitetônica' },
    { className: 'bg-porcelain', label: '2/5 · Luz de Porcelana' },
    { className: 'bg-aurora', label: '3/5 · Aurora de Seda (Animado)' },
    { className: 'bg-waves', label: '4/5 · Ondas Fluídas (Animado)' },
    { className: 'bg-beams', label: '5/5 · Luz Solar & Mineral (Animado)' }
  ];

  const bgSwitcherBtn = document.getElementById('bgSwitcherBtn');
  const bgSwitcherName = document.getElementById('bgSwitcherName');
  let activeBgIndex = 0;

  try {
    const saved = Number(localStorage.getItem('tarefas_preview_bg_idx'));
    if (!Number.isNaN(saved) && saved >= 0 && saved < BACKGROUNDS.length) {
      activeBgIndex = saved;
    }
  } catch {
    activeBgIndex = 0;
  }

  function applyBackground(index) {
    BACKGROUNDS.forEach((bg) => document.body.classList.remove(bg.className));
    const chosen = BACKGROUNDS[index];
    document.body.classList.add(chosen.className);
    if (bgSwitcherName) {
      bgSwitcherName.textContent = chosen.label;
    }
    try {
      localStorage.setItem('tarefas_preview_bg_idx', String(index));
    } catch {
      /* ignora caso localStorage esteja bloqueado */
    }
  }

  applyBackground(activeBgIndex);

  if (bgSwitcherBtn) {
    bgSwitcherBtn.addEventListener('click', () => {
      activeBgIndex = (activeBgIndex + 1) % BACKGROUNDS.length;
      applyBackground(activeBgIndex);
    });
  }

  const authSheet = document.getElementById('authSheet');
  const authSheetClose = document.getElementById('authSheetClose');
  const authSheetKicker = document.getElementById('authSheetKicker');
  const authSheetTitle = document.getElementById('authSheetTitle');
  const authSheetDesc = document.getElementById('authSheetDesc');
  const authSheetPreviewCard = document.getElementById('authSheetPreviewCard');
  const authSheetActionLabel = document.getElementById('authSheetActionLabel');
  const authSheetTargetPath = document.getElementById('authSheetTargetPath');
  const authSheetFeedback = document.getElementById('authSheetFeedback');
  const authSheetFeedbackText = document.getElementById('authSheetFeedbackText');
  const authSheetConfirm = document.getElementById('authSheetConfirm');
  const mockAccountSelect = document.getElementById('mockAccountSelect');

  const INFO_MODAL_COPY = {
    privacidade: {
      kicker: 'PRIVACIDADE · TAREFAS',
      title: 'Política de Privacidade',
      desc: 'Seus dados de agenda, prioridades e subtarefas pertencem exclusivamente a você e são vinculados de forma segura via Google OAuth.'
    },
    seguranca: {
      kicker: 'SEGURANÇA DE DADOS · TAREFAS',
      title: 'Segurança de Dados',
      desc: 'Utilizamos conexões protegidas e autenticação sem armazenamento de senhas locais para manter sua conta e compromissos protegidos.'
    },
    termos: {
      kicker: 'TERMOS · TAREFAS',
      title: 'Termos de Uso',
      desc: 'Protótipo inicial da aplicação Tarefas. Os termos completos serão disponibilizados na versão de produção.'
    },
    lgpd: {
      kicker: 'CONFORMIDADE · LGPD',
      title: 'Conformidade e LGPD',
      desc: 'Coletamos apenas nome, e-mail e foto do seu perfil Google mediante consentimento explícito no momento do acesso.'
    },
    instagram: {
      kicker: 'REDE SOCIAL · INSTAGRAM',
      title: 'Tarefas no Instagram (@tarefas.app)',
      desc: 'Canal oficial fictício para novidades de design, dicas de produtividade e atualizações do aplicativo.'
    },
    facebook: {
      kicker: 'REDE SOCIAL · FACEBOOK',
      title: 'Tarefas no Facebook (/tarefasapp)',
      desc: 'Página oficial fictícia para comunicados e comunidade de usuários do Tarefas.'
    },
    twitter: {
      kicker: 'REDE SOCIAL · TWITTER',
      title: 'Tarefas no Twitter (@tarefasapp)',
      desc: 'Perfil oficial fictício para atualizações rápidas de lançamento e notas de versão.'
    }
  };

  function openAuthSheet(mode) {
    if (!authSheet) return;
    const isCadastro = mode === 'cadastro';

    if (authSheetPreviewCard) authSheetPreviewCard.hidden = false;
    if (authSheetFeedback) authSheetFeedback.hidden = true;

    if (authSheetKicker) {
      authSheetKicker.textContent = isCadastro
        ? 'PRÓXIMA TELA (03) · CRIAR CONTA'
        : 'PRÓXIMA TELA (02) · LOGIN';
    }
    if (authSheetTitle) {
      authSheetTitle.textContent = isCadastro
        ? 'Criar conta com sua Conta Google'
        : 'Entrar com sua Conta Google';
    }
    if (authSheetDesc) {
      authSheetDesc.textContent = isCadastro
        ? 'Na próxima tela (03-cadastro/), conectaremos seu perfil Google para iniciar sua agenda personalizada no Tarefas.'
        : 'Na próxima tela (02-login/), o usuário conecta sua conta Google com um clique para acessar a agenda e tarefas.';
    }
    if (authSheetActionLabel) {
      authSheetActionLabel.textContent = isCadastro
        ? 'Criar conta usando Google'
        : 'Continuar com Google';
    }
    if (authSheetTargetPath) {
      authSheetTargetPath.textContent = isCadastro
        ? 'Pasta prevista: 03-cadastro/index.html'
        : 'Pasta prevista: 02-login/index.html';
    }
    if (authSheetConfirm) {
      authSheetConfirm.textContent = 'Fechar prévia';
    }

    authSheet.hidden = false;
    authSheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function openInfoSheet(topic) {
    const content = INFO_MODAL_COPY[topic];
    if (!authSheet || !content) return;

    if (authSheetPreviewCard) authSheetPreviewCard.hidden = true;
    if (authSheetFeedback) authSheetFeedback.hidden = true;

    if (authSheetKicker) authSheetKicker.textContent = content.kicker;
    if (authSheetTitle) authSheetTitle.textContent = content.title;
    if (authSheetDesc) authSheetDesc.textContent = content.desc;
    if (authSheetConfirm) authSheetConfirm.textContent = 'Entendi';

    authSheet.hidden = false;
    authSheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAuthSheet() {
    if (!authSheet) return;
    authSheet.hidden = true;
    authSheet.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-auth-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      const mode = trigger.getAttribute('data-auth-trigger') || 'login';
      if (mode === 'login' || mode === 'cadastro') {
        return;
      }
      event.preventDefault();
      openAuthSheet(mode);
    });
  });

  document.querySelectorAll('[data-info-modal]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const topic = trigger.getAttribute('data-info-modal');
      if (topic) openInfoSheet(topic);
    });
  });

  if (mockAccountSelect) {
    mockAccountSelect.addEventListener('click', () => {
      if (authSheetFeedback && authSheetFeedbackText) {
        authSheetFeedbackText.textContent =
          'Conta Google simulada: Ana Clara Ribeiro conectada! Quando a tela da agenda for criada, este clique levará direto para a aplicação.';
        authSheetFeedback.hidden = false;
      }
    });
  }

  if (authSheetClose) {
    authSheetClose.addEventListener('click', closeAuthSheet);
  }
  if (authSheetConfirm) {
    authSheetConfirm.addEventListener('click', closeAuthSheet);
  }
  if (authSheet) {
    authSheet.addEventListener('click', (event) => {
      if (event.target === authSheet) closeAuthSheet();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && authSheet && !authSheet.hidden) {
      closeAuthSheet();
    }
  });

  /* Animação progressiva de revelação dos blocos ao abrir e rolar */
  const revealItems = document.querySelectorAll('.reveal-item');
  if (revealItems.length > 0 && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('has-js-reveal');

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    requestAnimationFrame(() => {
      revealItems.forEach((item) => observer.observe(item));
    });
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* Scroll-Spy para Nav Bar Inferior Mobile */
  const mobileNavLinks = document.querySelectorAll('.mobile-bottom-nav .mobile-nav-item[href^="#"]');

  function updateMobileActiveNav() {
    const scrollY = window.scrollY + 140;
    const pilares = document.getElementById('pilares');
    const inPilares = pilares && scrollY >= pilares.offsetTop;

    mobileNavLinks.forEach((link) => {
      const href = link.getAttribute('href');
      const isMatch =
        (inPilares && href === '#pilares') ||
        (!inPilares && href === '#boas-vindas');
      link.classList.toggle('is-active', isMatch);
    });
  }

  window.addEventListener('scroll', updateMobileActiveNav, { passive: true });
  updateMobileActiveNav();
})();
