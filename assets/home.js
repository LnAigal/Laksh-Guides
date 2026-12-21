    const sidebar = document.getElementById('mobileDrawer');
    const overlay = document.getElementById('overlay');
    const menuToggle = document.getElementById('menuToggle');
    const drawerClose = document.getElementById('drawerClose');
    if (sidebar) sidebar.inert = true;

    function setDrawer(open) {
      if (!sidebar || !menuToggle || !overlay) return;
      const wasOpen = sidebar.classList.contains('active');
      sidebar.classList.toggle('active', open);
      sidebar.inert = !open;
      overlay.classList.toggle('active', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        (drawerClose || sidebar.querySelector('a[href]')).focus();
      } else if (wasOpen) {
        menuToggle.focus();
      }
    }

    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.addEventListener('click', () => setDrawer(!sidebar.classList.contains('active')));
    }
    if (overlay) overlay.addEventListener('click', () => setDrawer(false));
    document.querySelectorAll('.mobile-drawer a').forEach(a => {
      a.addEventListener('click', () => {
        const cat = a.dataset.drawerCategory;
        if (cat) {
          const matchingTab = document.querySelector(`.filter-tab[data-category="${cat}"]`);
          if (matchingTab) matchingTab.click();
        }
        setDrawer(false);
      });
    });
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebar && sidebar.classList.contains('active')) setDrawer(false);
    });

    if (sidebar) {
      sidebar.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab' || !sidebar.classList.contains('active')) return;
        const items = [...sidebar.querySelectorAll('a[href], button:not([disabled])')]
          .filter(el => el.getClientRects().length > 0);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    }

    // Search + Category Filter
    const searchInput = document.getElementById('searchInput');
    const cards = document.querySelectorAll('.guide-card');
    const filterTabs = document.querySelectorAll('.filter-tab');
    const emptyState = document.getElementById('emptyState');
    const guideCount = document.getElementById('guideCount');
    const guideCountLabel = document.getElementById('guideCountLabel');
    let activeCategory = 'all';

    function applyFilters() {
      const q = searchInput ? searchInput.value.toLowerCase().trim() : '';
      const grid = document.getElementById('guideGrid');
      const isFiltered = Boolean(q || activeCategory !== 'all');
      if (grid) grid.classList.toggle('is-filtered', isFiltered);
      let visible = 0;
      cards.forEach(card => {
        const haystack = (card.dataset.title + ' ' + card.dataset.keywords).toLowerCase();
        const cat = card.dataset.category || 'all';
        const matchSearch = !q || haystack.includes(q);
        const matchCat = activeCategory === 'all' || cat === activeCategory;
        const match = matchSearch && matchCat;
        card.style.display = match ? '' : 'none';
        if (match) visible++;
      });
      if (emptyState) emptyState.classList.toggle('visible', visible === 0);
      if (guideCount) {
        guideCount.textContent = visible;
        guideCount.setAttribute('aria-live', 'polite');
      }
      if (guideCountLabel) {
        guideCountLabel.textContent = isFiltered
          ? `${visible} ${visible === 1 ? 'match' : 'matches'}`
          : `${visible} guides`;
      }
    }

    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        activeCategory = tab.dataset.category || 'all';
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          searchInput.value = '';
          applyFilters();
          searchInput.blur();
        }
      });
    }

    // Theme toggle
    (function(){
      const btn = document.getElementById('themeToggle');
      if (!btn) return;
      const html = document.documentElement;
      const themeColor = document.getElementById('themeColorMeta');
      const themeColors = { light: '#f3f2ee', dark: '#171614' };
      const cur = html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      html.setAttribute('data-theme', cur);
      btn.classList.toggle('is-light', cur === 'light');
      if (themeColor) themeColor.content = themeColors[cur];
      btn.addEventListener('click', () => {
        const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        html.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        btn.classList.toggle('is-light', next === 'light');
        if (themeColor) themeColor.content = themeColors[next];
      });
    })();

    // Last visited highlight & Resume Learning card
    (function(){
      const resumeKicker = document.getElementById('resumeKicker');
      const resumeTitle = document.getElementById('resumeTitle');
      const resumeDesc = document.getElementById('resumeDesc');
      const resumeBtn = document.getElementById('resumeBtn');

      function updateResume(card, isVisited) {
        if (!card || !resumeTitle || !resumeBtn) return;
        resumeTitle.textContent = card.dataset.title || 'Git & GitHub Guide';
        const descEl = card.querySelector('.card-desc');
        if (resumeDesc && descEl) resumeDesc.textContent = descEl.textContent;
        resumeBtn.href = card.getAttribute('href') || 'GithubGuide.html';
        if (resumeKicker) resumeKicker.textContent = isVisited ? 'Continue Learning' : 'Recommended Start';
        resumeBtn.innerHTML = `${isVisited ? 'Resume Guide' : 'Open Guide'} <span>↗</span>`;
      }

      let last = null;
      try { last = localStorage.getItem('lastGuide'); } catch (e) {}
      if (last) {
        const card = document.querySelector(`.guide-card[data-id="${last}"]`);
        if (card) {
          card.classList.add('visited');
          const dot = card.querySelector('.visited-dot');
          if (dot) dot.style.display = 'inline-block';
          updateResume(card, true);
        }
      }

      cards.forEach(card => {
        card.addEventListener('click', () => {
          const id = card.dataset.id;
          if (!id) return;
          cards.forEach(c => {
            c.classList.remove('visited');
            const d = c.querySelector('.visited-dot');
            if (d) d.style.display = 'none';
          });
          card.classList.add('visited');
          const dot = card.querySelector('.visited-dot');
          if (dot) dot.style.display = 'inline-block';
          updateResume(card, true);
          try { localStorage.setItem('lastGuide', id); } catch (e) {}
        });
      });
    })();

    // Back to top
    (function(){
      const btn = document.getElementById('backTop');
      if (!btn) return;
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            btn.classList.toggle('visible', window.scrollY > 400);
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });
      btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    })();

    // Keyboard shortcut / to focus search
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
        e.preventDefault();
        if (searchInput) searchInput.focus();
      }
    });
