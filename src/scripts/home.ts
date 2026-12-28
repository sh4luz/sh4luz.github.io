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

type VectorMap = Record<string, number[]>;

const SEMANTIC_MIN_SCORE = 0.32;
const SEMANTIC_RELATIVE_RATIO = 0.78;
const SEMANTIC_DEBOUNCE_MS = 350;
const MAX_QUERY_CHARS = 1500;

function isSafeHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

interface QueryEmbeddingResponse {
  data?: Array<{ embedding?: number[] }>;
}

function extractEmbeddingVector(payload: unknown): number[] | null {
  const embedding = (payload as QueryEmbeddingResponse | null)?.data?.[0]?.embedding;
  return Array.isArray(embedding) && embedding.length > 0 ? embedding : null;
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
  const searchModeBadge = document.getElementById('search-mode-badge');
  const cardsGrid = document.getElementById('blog-cards-grid');
  const externalList = document.getElementById('external-articles-list');
  const noResults = document.getElementById('search-no-results');
  const originalCards = Array.from(document.querySelectorAll<HTMLElement>('[data-blog-card]'));

  let externalLoaded = false;
  let vectorsPromise: Promise<VectorMap | null> | null = null;
  const queryVectorCache = new Map<string, number[]>();
  let semanticTimer: number | null = null;
  let semanticAbort: AbortController | null = null;
  let latestQueryToken = 0;

  const embedEndpoint = SITE.ai.embedQueryEndpoint.trim();
  const embedApiKey = SITE.ai.embedQueryApiKey.trim();
  const semanticEnabled = Boolean(embedEndpoint && embedApiKey);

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

  function loadVectors(): Promise<VectorMap | null> {
    if (!vectorsPromise) {
      vectorsPromise = fetch('/vectors.json')
        .then((res) => (res.ok ? (res.json() as Promise<VectorMap>) : null))
        .catch(() => null);
    }
    return vectorsPromise;
  }

  async function fetchQueryVector(
    query: string,
    signal: AbortSignal
  ): Promise<number[] | null> {
    const normalized = query.slice(0, MAX_QUERY_CHARS).trim();
    const cached = queryVectorCache.get(normalized.toLowerCase());
    if (cached) return cached;

    try {
      const res = await fetch(embedEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${embedApiKey}`,
        },
        signal,
        body: JSON.stringify({ input: normalized }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as unknown;
      const vec = extractEmbeddingVector(data);
      if (vec && vec.length > 0) {
        queryVectorCache.set(normalized.toLowerCase(), vec);
      }
      return vec;
    } catch {
      return null;
    }
  }

  function restoreOriginalOrder(): void {
    if (!cardsGrid) return;
    for (const card of originalCards) {
      cardsGrid.appendChild(card);
    }
  }

  function setSearchBadge(label: string | null): void {
    if (!searchModeBadge) return;
    if (!label) {
      searchModeBadge.classList.add('hidden');
      return;
    }
    searchModeBadge.textContent = label;
    searchModeBadge.classList.remove('hidden');
  }

  function applyKeywordFilter(rawQuery: string): number {
    const query = rawQuery.toLowerCase().trim();
    const terms = query.split(/\s+/).filter(Boolean);
    let visibleCount = 0;

    if (!query) {
      restoreOriginalOrder();
    }

    for (const card of originalCards) {
      const haystack = card.dataset.searchText ?? '';
      const matched =
        !query || haystack.includes(query) || terms.every((t) => haystack.includes(t));
      card.classList.toggle('hidden', !matched);
      if (matched) visibleCount += 1;
    }

    if (noResults) {
      noResults.classList.toggle('hidden', visibleCount > 0);
    }
    return visibleCount;
  }

  async function runSemanticSearch(rawQuery: string, token: number): Promise<void> {
    if (!semanticEnabled || !cardsGrid) return;
    const trimmed = rawQuery.trim();
    if (trimmed.length < 3) return;

    semanticAbort?.abort();
    semanticAbort = new AbortController();
    setSearchBadge('Searching...');

    const [vectors, queryVec] = await Promise.all([
      loadVectors(),
      fetchQueryVector(trimmed, semanticAbort.signal),
    ]);

    if (token !== latestQueryToken) return;

    if (!vectors || !queryVec) {
      setSearchBadge(null);
      return;
    }

    // Verify vector space dimensions match before scoring
    const sampleVec = Object.values(vectors).find((v) => Array.isArray(v) && v.length > 0);
    if (!sampleVec || sampleVec.length !== queryVec.length) {
      setSearchBadge(null);
      return;
    }

    const qLower = trimmed.toLowerCase();
    const terms = qLower.split(/\s+/).filter(Boolean);

    const scored = originalCards.map((card, originalIndex) => {
      const slug = card.dataset.blogSlug ?? '';
      const haystack = card.dataset.searchText ?? '';
      const exactMatch = haystack.includes(qLower);
      const termHits = terms.filter((t) => haystack.includes(t)).length;
      const keywordBoost = exactMatch
        ? 0.45
        : terms.length > 0
          ? (termHits / terms.length) * 0.25
          : 0;

      const postVec = vectors[slug];
      const semanticScore =
        postVec && postVec.length === queryVec.length
          ? cosineSimilarity(queryVec, postVec)
          : 0;

      const combined = semanticScore + keywordBoost;
      return { card, combined, semanticScore, exactMatch, termHits, originalIndex };
    });

    const topSemantic = Math.max(...scored.map((item) => item.semanticScore), 0);
    const adaptiveCutoff = Math.max(
      SEMANTIC_MIN_SCORE,
      topSemantic * SEMANTIC_RELATIVE_RATIO
    );

    const ranked = scored
      .map((item) => ({
        ...item,
        matched:
          item.exactMatch ||
          (terms.length > 0 && item.termHits === terms.length) ||
          item.semanticScore >= adaptiveCutoff,
      }))
      .sort((a, b) => b.combined - a.combined || a.originalIndex - b.originalIndex);

    let visibleCount = 0;
    for (const item of ranked) {
      cardsGrid.appendChild(item.card);
      item.card.classList.toggle('hidden', !item.matched);
      if (item.matched) visibleCount += 1;
    }

    if (noResults) {
      noResults.classList.toggle('hidden', visibleCount > 0);
    }

    setSearchBadge('AI Ranked');
  }

  function handleSearchInput(): void {
    if (!searchInput) return;
    const rawQuery = searchInput.value;
    latestQueryToken += 1;
    const token = latestQueryToken;

    if (semanticTimer !== null) {
      window.clearTimeout(semanticTimer);
      semanticTimer = null;
    }

    if (!rawQuery.trim()) {
      semanticAbort?.abort();
      setSearchBadge(null);
      applyKeywordFilter('');
      return;
    }

    applyKeywordFilter(rawQuery);

    if (semanticEnabled && rawQuery.trim().length >= 3) {
      semanticTimer = window.setTimeout(() => {
        void runSemanticSearch(rawQuery, token);
      }, SEMANTIC_DEBOUNCE_MS);
    }
  }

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
  searchInput?.addEventListener('input', handleSearchInput);

  // Press "/" to quickly focus search
  window.addEventListener('keydown', (e) => {
    if (
      e.key === '/' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA'
    ) {
      e.preventDefault();
      searchInput?.focus();
    }
  });

  const initialQuery = new URLSearchParams(window.location.search).get('q');
  if (initialQuery && searchInput) {
    searchInput.value = initialQuery;
    handleSearchInput();
  }
}

initHome();
