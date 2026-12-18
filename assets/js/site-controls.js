(() => {
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const storageKey = 'blog-theme';
  const modes = ['light', 'dark', 'system'];
  const validChoice = (value) => ['light', 'dark'].includes(value);
  let choice = 'system';
  try {
    const stored = localStorage.getItem(storageKey);
    if (validChoice(stored)) choice = stored;
  } catch (_) {
    // System preference remains available when storage is blocked.
  }

  const applyTheme = () => {
    root.dataset.theme = choice;
    const resolved = choice === 'system'
      ? (media.matches ? 'dark' : 'light') : choice;
    for (const mode of ['light', 'dark']) {
      document.getElementById(`theme-color-${mode}`)?.setAttribute(
        'media', mode === resolved ? 'all' : 'not all'
      );
    }
    document.querySelectorAll('source[data-artwork-dark]').forEach((source) => {
      source.media = resolved === 'dark' ? 'all' : 'not all';
    });
    const next = modes[(modes.indexOf(choice) + 1) % modes.length];
    document.querySelectorAll('[data-theme-switch]').forEach((button) => {
      const labels = {
        light: button.dataset.labelLight,
        dark: button.dataset.labelDark,
        system: button.dataset.labelSystem,
      };
      const label = `${button.dataset.currentLabel}: ${labels[choice]}; `
        + `${button.dataset.nextLabel} ${labels[next]}`;
      button.setAttribute('aria-label', label);
      button.title = label;
    });
  };
  applyTheme();
  media.addEventListener('change', applyTheme);
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    choice = validChoice(event.newValue) ? event.newValue : 'system';
    applyTheme();
  });

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    const menu = document.querySelector('.compact-nav');
    if (menu) {
      const closeOutside = (event) => {
        if (menu.open && !menu.contains(event.target)) menu.open = false;
      };
      document.addEventListener('click', closeOutside);
      document.addEventListener('focusin', closeOutside);
      menu.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !menu.open) return;
        event.stopPropagation();
        menu.open = false;
        menu.querySelector('summary').focus();
      });
    }
    const masthead = document.querySelector('[data-home-masthead]');
    const intro = document.querySelector('.site-intro');
    if (masthead && intro) {
      let introVisible = true;
      const syncBrand = () => masthead.toggleAttribute('data-intro-visible',
        introVisible && !document.querySelector('.initial-content').hidden);
      const observer = new IntersectionObserver(([entry]) => {
        introVisible = entry.isIntersecting;
        syncBrand();
      }, { rootMargin: `-${masthead.offsetHeight}px 0px 0px` });
      observer.observe(intro);
      new MutationObserver(syncBrand).observe(
        document.querySelector('.initial-content'),
        { attributes: true, attributeFilter: ['hidden'] }
      );
    }
    document.querySelectorAll('[data-theme-switch]').forEach((button) => {
      button.addEventListener('click', () => {
        choice = modes[(modes.indexOf(choice) + 1) % modes.length];
        try {
          if (choice === 'system') localStorage.removeItem(storageKey);
          else localStorage.setItem(storageKey, choice);
        } catch (_) {
          // The chosen appearance still applies for this page.
        }
        applyTheme();
      });
    });
  });
})();
