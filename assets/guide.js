
    // ═════════════════════════════════════════════
    // 1. SIDEBAR TOGGLE (Mobile)
    // ═════════════════════════════════════════════
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    const menuBtn = document.getElementById('menuBtn');

    function setMenu(open) {
      const wasOpen = !!(sidebar && sidebar.classList.contains('active'));
      if (sidebar) sidebar.classList.toggle('active', open);
      if (overlay) overlay.classList.toggle('active', open);
      if (menuBtn) {
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      }
      document.body.style.overflow = open ? 'hidden' : '';
      syncSidebarInert();
      if (open) {
        const first = sidebar && sidebar.querySelector('.home-link, .toc a[href]');
        if (first) first.focus();
      } else if (wasOpen && menuBtn) {
        menuBtn.focus();
      }
    }

    function syncSidebarInert() {
      if (!sidebar) return;
      sidebar.toggleAttribute('inert', window.innerWidth <= 900 && !sidebar.classList.contains('active'));
    }
    syncSidebarInert();
    window.addEventListener('resize', syncSidebarInert);

    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.addEventListener('click', () => {
        setMenu(!(sidebar && sidebar.classList.contains('active')));
      });
    }
    if (overlay) overlay.addEventListener('click', () => setMenu(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebar && sidebar.classList.contains('active')) setMenu(false);
    });
    document.querySelectorAll('.toc a').forEach(a => {
      a.addEventListener('click', () => setMenu(false));
    });
    // keep Tab inside the sidebar while it is open
    if (sidebar) sidebar.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !sidebar.classList.contains('active')) return;
      const items = [...sidebar.querySelectorAll('a[href], button:not([disabled])')]
        .filter(el => el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // ═════════════════════════════════════════════
    // 2. COPY TO CLIPBOARD
    // ═════════════════════════════════════════════
    document.querySelectorAll('pre').forEach(pre => {
      const tip = pre.querySelector('.copy-tip');
      if (!tip) return;
      tip.addEventListener('click', async () => {
        const code = pre.querySelector('code');
        try {
          await navigator.clipboard.writeText(code ? code.innerText : pre.textContent);
          tip.textContent = 'Copied!';
          tip.classList.add('copied');
          setTimeout(() => {
            tip.textContent = 'Copy';
            tip.classList.remove('copied');
          }, 1800);
        } catch {
          tip.textContent = 'Failed';
        }
      });
    });

    // ═════════════════════════════════════════════
    // 3. TYPEWRITER
    // ═════════════════════════════════════════════
    (function typewriter() {
      const el = document.getElementById('typewriter-text');
      if (!el) return;
      const text = el.textContent.trim();
      const cursor = el.parentElement.querySelector('.typewriter-cursor');
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (cursor) cursor.style.display = 'none';
        return;
      }
      el.textContent = '';
      let i = 0;
      function tick() {
        if (i < text.length) {
          el.textContent += text.charAt(i);
          i++;
          const delay = text.charAt(i - 1) === '.' || text.charAt(i - 1) === ',' ? 60 : 20;
          setTimeout(tick, delay);
        } else if (cursor) {
          cursor.style.display = 'none';
        }
      }
      setTimeout(tick, 800);
    })();

    // ═════════════════════════════════════════════
    // 4. TOC ACTIVE HIGHLIGHT
    // ═════════════════════════════════════════════
    const sections = [];
    document.querySelectorAll('.toc a').forEach(a => {
      const href = a.getAttribute('href');
      if (href && href.startsWith('#')) {
        const el = document.querySelector(href);
        if (el) sections.push({ el, link: a });
      }
    });
    const tocLinks = document.querySelectorAll('.toc a');

    function highlightTOC() {
      let current = sections[0];
      for (const s of sections) {
        const rect = s.el.getBoundingClientRect();
        if (rect.top <= 120) current = s;
        else break;
      }
      tocLinks.forEach(a => a.classList.remove('active'));
      if (current) current.link.classList.add('active');
    }
    let tocTicking = false;
    window.addEventListener('scroll', () => {
      if (tocTicking) return;
      tocTicking = true;
      requestAnimationFrame(() => { tocTicking = false; highlightTOC(); });
    }, { passive: true });
    highlightTOC();

    // ═════════════════════════════════════════════
    // 5. BACK TO TOP
    // ═════════════════════════════════════════════
    const backTop = document.getElementById('back-top');
    if (backTop) {
      let backTicking = false;
      window.addEventListener('scroll', () => {
        if (backTicking) return;
        backTicking = true;
        requestAnimationFrame(() => {
          backTop.classList.toggle('visible', window.scrollY > 400);
          backTicking = false;
        });
      }, { passive: true });
      backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // ═════════════════════════════════════════════
    // 6. SCROLL REVEAL
    // ═════════════════════════════════════════════
    (function scrollReveal() {
      const cards = document.querySelectorAll('.card');
      if (!cards.length || !('IntersectionObserver' in window)) {
        cards.forEach(c => c.classList.add('visible'));
        return;
      }
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      cards.forEach(card => observer.observe(card));
    })();

    // ═════════════════════════════════════════════
    // 7. 3D TILT
    // ═════════════════════════════════════════════
    (function tiltEffect() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cards = document.querySelectorAll('.card');
      cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;
          const rotateX = ((y - centerY) / centerY) * -2;
          const rotateY = ((x - centerX) / centerX) * 2;
          card.style.transform =
            `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    })();

    // ═════════════════════════════════════════════
    // 8. PARALLAX ORBS
    // ═════════════════════════════════════════════
    (function parallaxOrbs() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const orbs = document.querySelectorAll('.orb');
      if (!orbs.length) return;
      document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        orbs.forEach((orb, i) => {
          const speed = 2 + i;
          orb.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
        });
      }, { passive: true });
    })();


    // ═════════════════════════════════════════════
    // 9. READING PROGRESS
    // ═════════════════════════════════════════════
    (function readingProgress() {
      const bar = document.createElement('div');
      bar.id = 'scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
      let ticking = false;
      function update() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
        ticking = false;
      }
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      }, { passive: true });
      window.addEventListener('resize', update, { passive: true });
      update();
    })();

    // ═════════════════════════════════════════════
    // 10. QUICK TOPIC FILTER (press / to focus)
    // ═════════════════════════════════════════════
    (function tocFilter() {
      const toc = document.getElementById('toc-menu');
      if (!toc) return;
      const wrap = document.createElement('div');
      wrap.className = 'toc-filter-wrap';
      const input = document.createElement('input');
      input.type = 'search';
      input.className = 'toc-filter';
      input.placeholder = 'Filter topics…';
      input.setAttribute('aria-label', 'Filter topics in this guide');
      const hint = document.createElement('span');
      hint.className = 'toc-shortcut';
      hint.setAttribute('aria-hidden', 'true');
      hint.textContent = '/';
      wrap.append(input, hint);
      const empty = document.createElement('div');
      empty.className = 'toc-empty';
      empty.textContent = 'No matching topics';
      empty.hidden = true;
      toc.before(wrap);
      toc.after(empty);
      const links = [...toc.querySelectorAll('a')];
      function apply() {
        const q = input.value.toLowerCase().trim();
        let shown = 0;
        links.forEach(a => {
          const text = (a.textContent + ' ' + (a.getAttribute('href') || '')).toLowerCase();
          const match = !q || text.includes(q);
          a.classList.toggle('filtered-out', !match);
          if (match) shown++;
        });
        empty.hidden = shown !== 0;
      }
      input.addEventListener('input', apply);
      input.addEventListener('keydown', e => {
        if (e.key === 'Escape') { input.value = ''; apply(); input.blur(); }
      });
      document.addEventListener('keydown', e => {
        if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) return;
        e.preventDefault();
        input.focus();
      });
    })();

    // ═════════════════════════════════════════════
    // 11. OPTIONAL CONFETTI ON COPY (GitHub + Linux)
    // ═════════════════════════════════════════════
    (function confettiOnCopy() {
      if (document.body.dataset.confetti !== 'true') return;
      document.querySelectorAll('pre').forEach(pre => {
        const btn = pre.querySelector('.copy-tip');
        if (!btn || btn.dataset.confettiBound) return;
        btn.dataset.confettiBound = 'true';
        btn.addEventListener('click', () => {
          setTimeout(() => {
            if (!btn.classList.contains('copied')) return;
            const rect = btn.getBoundingClientRect();
            const container = document.createElement('div');
            container.className = 'confetti-container';
            container.style.left = (rect.left + rect.width / 2) + 'px';
            container.style.top = (rect.top + rect.height / 2) + 'px';
            const colors = ['#6366f1', '#8b5cf6', '#a855f7', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e'];
            for (let i = 0; i < 12; i++) {
              const c = document.createElement('div');
              c.className = 'confetti';
              c.style.background = colors[Math.floor(Math.random() * colors.length)];
              c.style.width = (4 + Math.random() * 4) + 'px';
              c.style.height = (4 + Math.random() * 4) + 'px';
              c.style.animationDuration = (0.5 + Math.random() * 0.6) + 's';
              c.style.transform = `translate(${(Math.random() - 0.5) * 40}px, ${(Math.random() - 0.5) * 20}px)`;
              container.appendChild(c);
            }
            document.body.appendChild(container);
            setTimeout(() => container.remove(), 1200);
          }, 60);
        });
      });
    })();

(function themeToggle(){
      const html = document.documentElement;
      const btn = document.getElementById('themeToggle');
      if(!btn) return;
      const sys = () => window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      const themeColor = document.getElementById('themeColorMeta');
      const themeColors = { light: '#f8fafc', dark: '#07080e' };
      const apply = t => {
        html.setAttribute('data-theme', t); btn.classList.toggle('is-light', t === 'light');
        if (themeColor) themeColor.content = themeColors[t] || themeColors.dark;
      };
      apply(html.getAttribute('data-theme') || sys());
      btn.addEventListener('click', () => {
        const next = (html.getAttribute('data-theme') || sys()) === 'light' ? 'dark' : 'light';
        apply(next);
        try{ localStorage.setItem('theme', next); }catch(e){}
      });
    })();
