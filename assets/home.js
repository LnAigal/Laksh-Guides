
    const sidebar = document.getElementById('mobileDrawer');
    const overlay = document.getElementById('overlay');
    const menuToggle = document.getElementById('menuToggle');
    const drawerClose = document.getElementById('drawerClose');
    sidebar.inert = true;
    function setDrawer(open) {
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
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.addEventListener('click', () => setDrawer(!sidebar.classList.contains('active')));
    overlay.addEventListener('click', () => setDrawer(false));
    document.querySelectorAll('.mobile-drawer a').forEach(a => {
      a.addEventListener('click', () => setDrawer(false));
    });
    drawerClose.addEventListener('click', () => setDrawer(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebar.classList.contains('active')) setDrawer(false);
    });
    // keep Tab inside the drawer while it is open
    sidebar.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !sidebar.classList.contains('active')) return;
      const items = [...sidebar.querySelectorAll('a[href], button:not([disabled])')]
        .filter(el => el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // Search
    const searchInput = document.getElementById('searchInput');
    const cards = document.querySelectorAll('.guide-card');
    const emptyState = document.getElementById('emptyState');
    const guideCount = document.getElementById('guideCount');
    const guideCountLabel = document.getElementById('guideCountLabel');
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase().trim();
      let visible = 0;
      cards.forEach(card => {
        const haystack = (card.dataset.title + ' ' + card.dataset.keywords).toLowerCase();
        const match = !q || haystack.includes(q);
        card.style.display = match ? '' : 'none';
        if (match) visible++;
      });
      emptyState.classList.toggle('visible', visible === 0);
      guideCount.textContent = visible;
      guideCountLabel.textContent = q ? (visible === 1 ? 'match' : 'matches') : 'guides';
      guideCount.setAttribute('aria-live', 'polite');
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        searchInput.value = '';
        searchInput.dispatchEvent(new Event('input'));
      }
    });

    // Scroll reveal
    (function() {
      const cards = document.querySelectorAll('.guide-card');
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
      }, { threshold: 0.1 });
      cards.forEach(card => observer.observe(card));
    })();

    // 3D tilt on guide cards
    (function() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      document.querySelectorAll('.guide-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const cx = rect.width / 2;
          const cy = rect.height / 2;
          card.style.transform =
            `perspective(800px) rotateX(${((y - cy) / cy) * -1.5}deg) rotateY(${((x - cx) / cx) * 1.5}deg) translateY(-2px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    })();

    // Theme toggle
    (function(){
      const btn = document.getElementById('themeToggle');
      const html = document.documentElement;
      const themeColor = document.getElementById('themeColorMeta');
      const themeColors = { light: '#f1f5f9', dark: '#0f111a' };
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

    // Last visited highlight
    (function(){
      let last = null;
      try { last = localStorage.getItem('lastGuide'); } catch (e) {}
      if (last) {
        const card = document.querySelector(`.guide-card[data-id="${last}"]`);
        if (card) {
          card.classList.add('visited');
          const dot = card.querySelector('.visited-dot');
          if (dot) dot.style.display = 'inline-block';
        }
      }
      const cards = document.querySelectorAll('.guide-card');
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
          try { localStorage.setItem('lastGuide', id); } catch (e) {}
        });
      });
    })();

    // Back to top
    (function(){
      const btn = document.getElementById('backTop');
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            btn.classList.toggle('visible', window.scrollY > 400);
            ticking = false;
          });
          ticking = true;
        }
      });
      btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    })();

    // Keyboard shortcut / to focus search
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.focus();
      }
    });
