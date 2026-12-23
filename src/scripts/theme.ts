function initThemeAndMenus(): void {
  const closeAllMenus = () => {
    document.querySelectorAll<HTMLElement>('[data-menu-panel]').forEach((panel) => {
      panel.classList.add('hidden');
    });
    document.querySelectorAll<HTMLButtonElement>('[data-menu-toggle]').forEach((btn) => {
      btn.setAttribute('aria-expanded', 'false');
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      window.dispatchEvent(new CustomEvent('themeChanged', { detail: { isDark } }));
      closeAllMenus();
    });
  });

  document.querySelectorAll<HTMLElement>('[data-menu-root]').forEach((root) => {
    const toggle = root.querySelector<HTMLButtonElement>('[data-menu-toggle]');
    const panel = root.querySelector<HTMLElement>('[data-menu-panel]');
    if (!toggle || !panel) return;

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = panel.classList.contains('hidden');
      closeAllMenus();
      if (willOpen) {
        panel.classList.remove('hidden');
        toggle.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', (event) => {
    const target = event.target as Node | null;
    if (!target) return;
    const insideMenu = Array.from(
      document.querySelectorAll<HTMLElement>('[data-menu-root]')
    ).some((root) => root.contains(target));
    if (!insideMenu) {
      closeAllMenus();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAllMenus();
    }
  });
}

initThemeAndMenus();
