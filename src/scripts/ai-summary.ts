import { getJsonCookie, setJsonCookie } from './cookies';

interface SummaryPrefs {
  lang?: 'si' | 'en';
}

const PREF_COOKIE = 'sg_summary_prefs';

export function initAiSummary(): void {
  const root = document.querySelector<HTMLElement>('[data-ai-summary-root]');
  if (!root) return;

  const toggleBtn = root.querySelector<HTMLButtonElement>('[data-ai-summary-toggle]');
  const panel = root.querySelector<HTMLElement>('[data-ai-summary-panel]');
  const chevron = root.querySelector<SVGElement>('[data-ai-summary-chevron]');
  const textEl = root.querySelector<HTMLElement>('[data-ai-summary-text]');
  const langButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-summary-lang]')
  );

  const summarySi = root.dataset.summarySi ?? '';
  const summaryEn = root.dataset.summaryEn ?? '';
  const defaultLang = (root.dataset.defaultLang === 'en' ? 'en' : 'si') as 'si' | 'en';

  const savedPrefs = getJsonCookie<SummaryPrefs>(PREF_COOKIE);
  const initialLang: 'si' | 'en' =
    savedPrefs?.lang === 'en' && summaryEn
      ? 'en'
      : savedPrefs?.lang === 'si' && summarySi
        ? 'si'
        : defaultLang;

  function applyLang(lang: 'si' | 'en', persist = false): void {
    const content = lang === 'si' ? summarySi || summaryEn : summaryEn || summarySi;
    if (textEl) textEl.textContent = content;

    for (const btn of langButtons) {
      const isSelected = btn.dataset.summaryLang === lang;
      btn.classList.toggle('bg-gray-900', isSelected);
      btn.classList.toggle('text-white', isSelected);
      btn.classList.toggle('dark:bg-white', isSelected);
      btn.classList.toggle('dark:text-gray-900', isSelected);
      btn.classList.toggle('text-gray-600', !isSelected);
      btn.classList.toggle('dark:text-gray-300', !isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    }

    if (persist) {
      setJsonCookie(PREF_COOKIE, { lang } satisfies SummaryPrefs, 365);
    }
  }

  applyLang(initialLang, false);

  toggleBtn?.addEventListener('click', () => {
    if (!panel) return;
    const nextOpen = Boolean(panel.hidden);
    panel.hidden = !nextOpen;
    toggleBtn.setAttribute('aria-expanded', String(nextOpen));
    chevron?.classList.toggle('rotate-180', nextOpen);
  });

  for (const btn of langButtons) {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.summaryLang === 'en' ? 'en' : 'si';
      applyLang(lang, true);
    });
  }
}
