    // ═════════════════════════════════════════════
    // 1. FLOATING TOC / DRAWER TOGGLE (< 1240px)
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
      sidebar.toggleAttribute('inert', window.innerWidth <= 1239 && !sidebar.classList.contains('active'));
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
    // 3. TOC ACTIVE HIGHLIGHT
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
    // 4. BACK TO TOP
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
    // 5. READING PROGRESS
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
    // 6. QUICK TOPIC FILTER (press / to focus)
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
        if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
        e.preventDefault();
        if (window.innerWidth <= 1239 && sidebar && !sidebar.classList.contains('active')) {
          setMenu(true);
        }
        input.focus();
      });
    })();

    // ═════════════════════════════════════════════
    // 7. CLEAN BREADCRUMB & MOBILE BAR ACTIONS + THEME TOGGLE
    // ═════════════════════════════════════════════
    (function cleanBreadcrumb() {
      const link = document.querySelector('.breadcrumb a');
      if (link && link.textContent.includes('⌂')) {
        link.textContent = link.textContent.replace(/⌂\s*/g, '').trim();
      }
    })();

    (function themeToggle(){
      const html = document.documentElement;
      const btn = document.getElementById('themeToggle');
      const menuBar = document.getElementById('menu-bar');
      let mobileThemeBtn = null;

      if (menuBar && !menuBar.querySelector('.menu-actions')) {
        const actions = document.createElement('div');
        actions.className = 'menu-actions';
        const homeBtn = document.createElement('a');
        homeBtn.href = 'index.html';
        homeBtn.className = 'menu-action-btn menu-home-btn';
        homeBtn.setAttribute('aria-label', 'Back to all guides');
        homeBtn.title = 'All Guides';

        mobileThemeBtn = document.createElement('button');
        mobileThemeBtn.type = 'button';
        mobileThemeBtn.className = 'menu-action-btn';
        mobileThemeBtn.setAttribute('aria-label', 'Toggle theme');
        mobileThemeBtn.title = 'Toggle theme';
        const icon = document.createElement('span');
        icon.className = 'theme-icon';
        icon.setAttribute('aria-hidden', 'true');
        mobileThemeBtn.appendChild(icon);

        actions.append(homeBtn, mobileThemeBtn);
        menuBar.appendChild(actions);
      }

      const sys = () => window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      const themeColor = document.getElementById('themeColorMeta');
      const themeColors = { light: '#f3f2ee', dark: '#171614' };
      const apply = t => {
        html.setAttribute('data-theme', t);
        if (btn) btn.classList.toggle('is-light', t === 'light');
        if (mobileThemeBtn) mobileThemeBtn.classList.toggle('is-light', t === 'light');
        if (themeColor) themeColor.content = themeColors[t] || themeColors.light;
      };
      apply(html.getAttribute('data-theme') || sys());
      const toggle = () => {
        const next = (html.getAttribute('data-theme') || sys()) === 'light' ? 'dark' : 'light';
        apply(next);
        try{ localStorage.setItem('theme', next); }catch(e){}
      };
      if (btn) btn.addEventListener('click', toggle);
      if (mobileThemeBtn) mobileThemeBtn.addEventListener('click', toggle);
    })();
