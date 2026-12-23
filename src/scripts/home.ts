import { SITE } from '../config/site';

interface ExternalArticle {
  platform: 'DEV.to' | 'Medium';
  title: string;
  url: string;
  date: number;
}

interface DevToItem {
  title?: string;
  url?: string;
  published_at?: string;
}

interface MediumItem {
  title?: string;
  link?: string;
  pubDate?: string;
}

function isSafeHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function renderSpinner(container: HTMLElement): void {
  container.replaceChildren();
  const wrap = document.createElement('div');
  wrap.className = 'flex flex-col items-center justify-center py-24';
  const spinner = document.createElement('div');
  spinner.className =
    'w-10 h-10 border-4 border-gray-100 dark:border-gray-800 border-t-gray-900 dark:border-t-gray-100 rounded-full animate-spin';
  wrap.appendChild(spinner);
  container.appendChild(wrap);
}

function renderEmpty(container: HTMLElement, text: string): void {
  container.replaceChildren();
  const wrap = document.createElement('div');
  wrap.className = 'flex flex-col items-center justify-center py-24';
  const p = document.createElement('p');
  p.className = 'text-gray-500 dark:text-gray-400';
  p.textContent = text;
  wrap.appendChild(p);
  container.appendChild(wrap);
}

function initHome(): void {
  const hash = window.location.hash.slice(1).trim();
  if (hash && /^[a-z0-9-]+$/i.test(hash)) {
    window.location.replace(`/blogs/${hash}`);
    return;
  }

  const btnInternal = document.getElementById('btn-tab-internal');
  const btnExternal = document.getElementById('btn-tab-external');
  const tabInternal = document.getElementById('tab-internal');
  const tabExternal = document.getElementById('tab-external');
  const searchContainer = document.getElementById('search-container');
  const searchInput = document.getElementById('search-input') as HTMLInputElement | null;
  const externalList = document.getElementById('external-articles-list');
  const noResults = document.getElementById('search-no-results');
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-blog-card]'));

  let externalLoaded = false;

  const activeClasses = [
    'border-gray-900',
    'text-gray-900',
    'dark:border-gray-100',
    'dark:text-gray-100',
  ];
  const inactiveClasses = [
    'border-transparent',
    'text-gray-400',
    'dark:text-gray-600',
  ];

  async function loadExternalArticles(): Promise<void> {
    if (!externalList || externalLoaded) return;
    externalLoaded = true;
    renderSpinner(externalList);

    const articles: ExternalArticle[] = [];

    try {
      const devRes = await fetch(
        `https://dev.to/api/articles?username=${encodeURIComponent(SITE.devToUsername)}`
      );
      if (devRes.ok) {
        const devData = (await devRes.json()) as DevToItem[];
        for (const item of devData) {
          if (!item.title || !item.url || !item.published_at || !isSafeHttpsUrl(item.url)) {
            continue;
          }
          articles.push({
            platform: 'DEV.to',
            title: item.title,
            url: item.url,
            date: new Date(item.published_at).getTime(),
          });
        }
      }
    } catch (err) {
      console.warn('Failed DEV.to fetch', err);
    }

    try {
      const medRes = await fetch(
        `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(SITE.mediumRssUrl)}`
      );
      if (medRes.ok) {
        const medData = (await medRes.json()) as { items?: MediumItem[] };
        for (const item of medData.items ?? []) {
          if (!item.title || !item.link || !item.pubDate || !isSafeHttpsUrl(item.link)) {
            continue;
          }
          articles.push({
            platform: 'Medium',
            title: item.title,
            url: item.link,
            date: new Date(item.pubDate).getTime(),
          });
        }
      }
    } catch (err) {
      console.warn('Failed Medium fetch', err);
    }

    articles.sort((a, b) => b.date - a.date);

    if (articles.length === 0) {
      renderEmpty(externalList, 'No external publications found yet.');
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'grid gap-10';

    for (const art of articles) {
      const link = document.createElement('a');
      link.href = art.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className =
        'border-l-4 border-gray-300 dark:border-gray-700 hover:border-gray-900 dark:hover:border-gray-100 pl-6 py-2 block group transition-colors';

      const meta = document.createElement('div');
      meta.className = 'flex items-center gap-2 mb-2';
      const span = document.createElement('span');
      span.className =
        'text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest';
      const dateStr = Number.isNaN(art.date)
        ? ''
        : new Date(art.date).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });
      span.textContent = dateStr ? `${art.platform} — ${dateStr}` : art.platform;
      meta.appendChild(span);

      const h3 = document.createElement('h3');
      h3.className =
        'text-2xl font-bold mb-3 text-gray-900 dark:text-gray-100 line-clamp-2 leading-tight group-hover:underline underline-offset-4';
      h3.textContent = art.title;

      link.appendChild(meta);
      link.appendChild(h3);
      grid.appendChild(link);
    }

    externalList.replaceChildren(grid);
  }

  function switchTab(tab: 'internal' | 'external'): void {
    if (!btnInternal || !btnExternal || !tabInternal || !tabExternal) return;

    if (tab === 'internal') {
      btnInternal.classList.add(...activeClasses);
      btnInternal.classList.remove(...inactiveClasses);
      btnExternal.classList.add(...inactiveClasses);
      btnExternal.classList.remove(...activeClasses);
      tabInternal.classList.remove('hidden');
      tabExternal.classList.add('hidden');
      searchContainer?.classList.remove('hidden');
    } else {
      btnExternal.classList.add(...activeClasses);
      btnExternal.classList.remove(...inactiveClasses);
      btnInternal.classList.add(...inactiveClasses);
      btnInternal.classList.remove(...activeClasses);
      tabExternal.classList.remove('hidden');
      tabInternal.classList.add('hidden');
      searchContainer?.classList.add('hidden');
      void loadExternalArticles();
    }
  }

  btnInternal?.addEventListener('click', () => switchTab('internal'));
  btnExternal?.addEventListener('click', () => switchTab('external'));

  searchInput?.addEventListener('input', () => {
    const query = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

    for (const card of cards) {
      const haystack = card.dataset.searchText ?? '';
      const matched = !query || haystack.includes(query);
      card.classList.toggle('hidden', !matched);
      if (matched) visibleCount += 1;
    }

    if (noResults) {
      noResults.classList.toggle('hidden', visibleCount > 0);
    }
  });
}

initHome();
