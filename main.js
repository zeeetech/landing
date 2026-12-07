// ============================================================================
// ZEETECH — main.js
// Zero dependências, progressive enhancement (se JS não rodar, tudo fica visível)
// ============================================================================
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------------------------------
  // 1. Ano dinâmico no rodapé
  // --------------------------------------------------------------------------
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // --------------------------------------------------------------------------
  // 2. Scroll-spy na navegação principal
  // --------------------------------------------------------------------------
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const navSections = navLinks
    .map((a) => ({ a, el: document.querySelector(a.getAttribute('href')) }))
    .filter((item) => item.el);

  if (navSections.length && 'IntersectionObserver' in window) {
    const visible = new Set();
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        let active = null;
        for (const item of navSections) {
          if (visible.has(item.el)) {
            active = item;
            break;
          }
        }
        navLinks.forEach((a) => a.classList.remove('active'));
        if (active) active.a.classList.add('active');
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    navSections.forEach(({ el }) => spyObserver.observe(el));
  }

  // --------------------------------------------------------------------------
  // 3. Scroll reveal (Apple-style) com stagger leve por container
  // --------------------------------------------------------------------------
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else if (revealEls.length) {
    const byParent = new Map();
    revealEls.forEach((el) => {
      const parent = el.parentElement;
      const list = byParent.get(parent) || [];
      list.push(el);
      byParent.set(parent, list);
    });
    byParent.forEach((siblings) => {
      if (siblings.length > 1) {
        siblings.forEach((el, idx) => {
          el.style.transitionDelay = `${Math.min(idx, 5) * 70}ms`;
        });
      }
    });

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // --------------------------------------------------------------------------
  // 4. Manifesto: iluminação palavra por palavra ligada ao scroll
  // --------------------------------------------------------------------------
  const wordTargets = Array.from(document.querySelectorAll('[data-scroll-words]'));
  const wordBlocks = wordTargets.map((el) => {
    const raw = (el.textContent || '').trim().replace(/\s+/g, ' ');
    const words = raw.split(' ');
    el.textContent = '';
    const spans = words.map((word, idx) => {
      const span = document.createElement('span');
      span.className = reducedMotion ? 'w lit' : 'w';
      span.textContent = idx < words.length - 1 ? `${word} ` : word;
      el.appendChild(span);
      return span;
    });
    return { el, spans };
  });

  function updateScrollWords() {
    const vh = window.innerHeight || 800;
    wordBlocks.forEach(({ el, spans }) => {
      const rect = el.getBoundingClientRect();
      const start = vh * 0.88;
      const end = vh * 0.28;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));
      const litCount = Math.round(progress * spans.length);
      for (let i = 0; i < spans.length; i++) {
        spans[i].classList.toggle('lit', i < litCount);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 5. Parallax sutil nas /molduras_de_janelas do hero
  // --------------------------------------------------------------------------
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]')).map((el) => ({
    el,
    speed: parseFloat(el.getAttribute('data-parallax')) || 0,
  }));

  function updateParallax() {
    if (!parallaxEls.length || window.innerWidth < 860) {
      parallaxEls.forEach(({ el }) => {
        el.style.transform = '';
      });
      return;
    }
    const y = Math.min(window.scrollY || 0, 900);
    parallaxEls.forEach(({ el, speed }) => {
      const offset = Math.round(y * speed * 10) / 10;
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  }

  if (!reducedMotion && (wordBlocks.length || parallaxEls.length)) {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        if (wordBlocks.length) updateScrollWords();
        if (parallaxEls.length) updateParallax();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  // --------------------------------------------------------------------------
  // 6. Contadores suaves na faixa de prova social
  // --------------------------------------------------------------------------
  const counterEls = Array.from(document.querySelectorAll('[data-count]'));
  if (counterEls.length && !reducedMotion && 'IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count'), 10);
          obs.unobserve(el);
          if (!Number.isFinite(target)) return;

          const startVal = target > 1000 ? target - 20 : 0;
          const duration = 700;
          const t0 = performance.now();

          const tick = (now) => {
            const p = Math.min(1, (now - t0) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(startVal + (target - startVal) * eased));
            if (p < 1) window.requestAnimationFrame(tick);
          };
          window.requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 }
    );
    counterEls.forEach((el) => countObserver.observe(el));
  }

  // --------------------------------------------------------------------------
  // 7. Formulário de contato (mailto:, zero backend) + pré-seleção de assunto
  // --------------------------------------------------------------------------
  const form = document.getElementById('briefing-form');
  const textarea = document.getElementById('projeto');
  const topicRadios = Array.from(document.querySelectorAll('input[name="assunto"]'));

  const TOPIC_PLACEHOLDERS = {
    'Consultoria / Projeto':
      'O que você quer construir, qual o cenário atual e o prazo que tem em mente? Escreve à vontade.',
    'zee.tech / Mentoria':
      'Qual seu momento hoje em programação e o que você quer aprender ou destravar na zee.tech?',
    'Palestra / Evento':
      'Conta sobre o evento, data estimada, formato (talk, workshop ou painel) e público esperado.',
  };

  function syncTopicPlaceholder(topic) {
    if (!textarea) return;
    textarea.placeholder =
      TOPIC_PLACEHOLDERS[topic] || TOPIC_PLACEHOLDERS['Consultoria / Projeto'];
  }

  function selectTopic(topic) {
    const match = topicRadios.find((r) => r.value === topic);
    if (match) {
      match.checked = true;
      syncTopicPlaceholder(match.value);
    }
  }

  topicRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) syncTopicPlaceholder(radio.value);
    });
  });

  document.querySelectorAll('[data-select-topic]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const topic = trigger.getAttribute('data-select-topic');
      if (topic) selectTopic(topic);
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const checked = topicRadios.find((r) => r.checked);
      const assunto = checked ? checked.value : 'Consultoria / Projeto';
      const nome = (form.nome?.value || '').trim();
      const email = (form.email?.value || '').trim();
      const pronomes = (form.pronomes?.value || '').trim();
      const projeto = (form.projeto?.value || '').trim();

      const subject = encodeURIComponent(`[zeetech] ${assunto} — ${nome}`);
      const lines = [
        `assunto: ${assunto}`,
        `nome: ${nome}`,
        pronomes ? `pronomes: ${pronomes}` : null,
        `email: ${email}`,
        '',
        projeto,
      ].filter((line) => line !== null);

      const body = encodeURIComponent(lines.join('\n'));
      window.location.href = `mailto:ola@zeetech.io?subject=${subject}&body=${body}`;
    });
  }

  // --------------------------------------------------------------------------
  // 8. Command palette (easter egg: tecla "/" ou botão na topbar)
  // --------------------------------------------------------------------------
  const pal = document.getElementById('pal');
  const palIn = document.getElementById('pal-in');
  const palList = document.getElementById('pal-list');
  const palOut = document.getElementById('pal-out');
  const cmdBtn = document.getElementById('cmd-btn');

  if (pal && palIn && palList && palOut) {
    const goTo = (selector) => {
      closePalette();
      const target = document.querySelector(selector);
      if (target) target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    };

    const COMMANDS = [
      { k: 'inicio', d: 'voltar ao topo', run: () => goTo('#inicio') },
      { k: 'atuacao', d: 'consultoria, educação e palestras', run: () => goTo('#atuacao') },
      { k: 'metodo', d: 'como a zeetech trabalha', run: () => goTo('#metodo') },
      { k: 'trabalhos', d: 'clientes e open source', run: () => goTo('#trabalhos') },
      { k: 'zee.tech', d: 'plataforma de cursos e mentoria', run: () => goTo('#zee-tech') },
      { k: 'palestras', d: 'talks, workshops e eventos', run: () => goTo('#palestras') },
      { k: 'contato', d: 'abrir formulário de contato', run: () => goTo('#contato') },
      {
        k: 'github',
        d: 'abrir github.com/zeeetech',
        run: () => {
          closePalette();
          window.open('https://github.com/zeeetech', '_blank', 'noopener,noreferrer');
        },
      },
      {
        k: 'whoami',
        d: 'sobre a zeetech',
        run: () => {
          palOut.style.display = 'block';
          palOut.textContent =
            'zeetech — tech ed, dev & expertise\n' +
            'cnpj 50.619.222/0001-19 · rj · desde 2023\n' +
            'elixirs, clojures, sistemas distribuídos & educação descomplicada.\n' +
            'github.com/zeeetech · ola@zeetech.io';
        },
      },
    ];

    let selectedIdx = 0;
    let filtered = COMMANDS;

    function renderList() {
      const q = palIn.value.trim().toLowerCase().replace(/^\/+/, '');
      filtered = COMMANDS.filter(
        (cmd) => cmd.k.includes(q) || cmd.d.toLowerCase().includes(q)
      );
      selectedIdx = Math.min(selectedIdx, Math.max(0, filtered.length - 1));
      palList.innerHTML = '';

      filtered.forEach((cmd, idx) => {
        const li = document.createElement('li');
        if (idx === selectedIdx) li.className = 'sel';

        const name = document.createElement('span');
        name.textContent = `/${cmd.k}`;
        const desc = document.createElement('span');
        desc.className = 'd';
        desc.textContent = cmd.d;

        li.appendChild(name);
        li.appendChild(desc);
        li.addEventListener('click', () => cmd.run());
        palList.appendChild(li);
      });
    }

    function openPalette() {
      pal.classList.add('open');
      palIn.value = '';
      palOut.style.display = 'none';
      palOut.textContent = '';
      selectedIdx = 0;
      renderList();
      window.requestAnimationFrame(() => palIn.focus());
    }

    function closePalette() {
      pal.classList.remove('open');
    }

    if (cmdBtn) {
      cmdBtn.addEventListener('click', openPalette);
    }

    pal.addEventListener('click', (e) => {
      if (e.target === pal) closePalette();
    });

    palIn.addEventListener('input', () => {
      selectedIdx = 0;
      palOut.style.display = 'none';
      renderList();
    });

    palIn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filtered.length) {
          selectedIdx = (selectedIdx + 1) % filtered.length;
          renderList();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filtered.length) {
          selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
          renderList();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIdx]) filtered[selectedIdx].run();
      } else if (e.key === 'Escape') {
        closePalette();
      }
    });

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        (e.target && e.target.isContentEditable);

      if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        openPalette();
      } else if (e.key === 'Escape' && pal.classList.contains('open')) {
        closePalette();
      }
    });
  }
})();
