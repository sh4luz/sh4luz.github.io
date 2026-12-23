import {
  initFirebase,
  onAuthStateChanged,
  signInWithGoogle,
  collection,
  onSnapshot,
  doc,
  deleteDoc,
} from './firebase';
import { showToast } from './toast';
import type { User } from 'firebase/auth';
import type { Firestore, Unsubscribe } from 'firebase/firestore';

interface BlogIndexEntry {
  name: string;
  title?: string;
  coverImage?: string;
  description?: string;
  date?: string;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function makeCalendarIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'w-4 h-4');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('viewBox', '0 0 24 24');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('stroke-width', '2');
  path.setAttribute(
    'd',
    'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
  );
  svg.appendChild(path);
  return svg;
}

function makeBookmarkFilledIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'w-6 h-6');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('viewBox', '0 0 24 24');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z');
  svg.appendChild(path);
  return svg;
}

function renderMessage(
  container: HTMLElement,
  title: string,
  subtitle: string,
  action: { label: string; href?: string; onClick?: () => void }
): void {
  const wrap = document.createElement('div');
  wrap.className = 'text-center py-20';

  const h3 = document.createElement('h3');
  h3.className = 'text-2xl font-bold mb-2 text-gray-900 dark:text-gray-100';
  h3.textContent = title;

  const p = document.createElement('p');
  p.className = 'text-gray-500 mb-8 text-lg italic';
  p.textContent = subtitle;

  wrap.appendChild(h3);
  wrap.appendChild(p);

  if (action.href) {
    const a = document.createElement('a');
    a.href = action.href;
    a.textContent = action.label;
    a.className =
      'inline-block text-sm font-bold text-gray-900 border-b border-gray-900 dark:text-gray-100 dark:border-gray-100 uppercase tracking-widest';
    wrap.appendChild(a);
  } else if (action.onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = action.label;
    btn.className =
      'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 px-6 py-3 rounded-full text-sm font-bold hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors cursor-pointer';
    btn.addEventListener('click', action.onClick);
    wrap.appendChild(btn);
  }

  container.replaceChildren(wrap);
}

async function initBookmarks(): Promise<void> {
  const container = document.getElementById('bookmarks-content');
  if (!container) return;

  let allBlogs: BlogIndexEntry[] = [];
  let unsub: Unsubscribe | null = null;

  try {
    const res = await fetch('/blogs/index.json');
    if (res.ok) {
      allBlogs = (await res.json()) as BlogIndexEntry[];
    }
  } catch (err) {
    console.warn('Could not load blog index:', err);
  }

  const removeBookmark = async (db: Firestore, user: User, slug: string) => {
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'bookmarks', slug));
      showToast('Bookmark removed!', 'success');
    } catch (err) {
      console.error('Error removing bookmark:', err);
      showToast('Could not remove bookmark.', 'error');
    }
  };

  try {
    const { auth, db } = await initFirebase();

    onAuthStateChanged(auth, (user) => {
      unsub?.();
      unsub = null;

      if (!user) {
        renderMessage(
          container,
          'Please sign in',
          'You need to sign in to view your bookmarks.',
          {
            label: 'Sign in with Google',
            onClick: () => {
              void signInWithGoogle().catch((err) => {
                console.error('Login failed:', err);
                showToast('Sign in failed.', 'error');
              });
            },
          }
        );
        return;
      }

      unsub = onSnapshot(
        collection(db, 'users', user.uid, 'bookmarks'),
        (snap) => {
          const slugs = snap.docs.map((d) => d.id);
          if (slugs.length === 0) {
            renderMessage(
              container,
              'No bookmarks yet.',
              'Explore the blog and save some posts!',
              { label: 'Go Home', href: '/' }
            );
            return;
          }

          const matched = allBlogs.filter((b) =>
            slugs.includes(b.name.replace(/\.md$/, ''))
          );

          if (matched.length === 0) {
            renderMessage(
              container,
              'No bookmarks yet.',
              'Saved posts could not be found in the current index.',
              { label: 'Go Home', href: '/' }
            );
            return;
          }

          const grid = document.createElement('div');
          grid.className = 'grid gap-10';

          for (const blog of matched) {
            const slug = blog.name.replace(/\.md$/, '');
            const title = blog.title || slug.replace(/-/g, ' ');
            const dateStr = blog.date
              ? new Date(blog.date).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })
              : '';

            const card = document.createElement('div');
            card.className =
              'relative border-l-4 border-gray-900 dark:border-gray-100 pl-6 py-2 hover:bg-gray-50 dark:hover:bg-[#1a1a1a] block transition-colors group';

            const link = document.createElement('a');
            link.href = `/blogs/${slug}`;
            link.className = 'block pr-12';

            if (blog.coverImage) {
              const img = document.createElement('img');
              img.src = blog.coverImage;
              img.alt = title;
              img.className = 'w-full h-48 object-cover rounded-xl mb-4';
              link.appendChild(img);
            }

            const h3 = document.createElement('h3');
            h3.className =
              'text-2xl font-bold mb-1 text-gray-900 dark:text-gray-100 group-hover:underline underline-offset-4';
            h3.textContent = title;
            link.appendChild(h3);

            if (dateStr) {
              const dateRow = document.createElement('div');
              dateRow.className =
                'text-xs text-gray-500 dark:text-gray-400 font-bold tracking-widest uppercase mb-3 flex items-center gap-2';
              dateRow.appendChild(makeCalendarIcon());
              dateRow.appendChild(document.createTextNode(dateStr));
              link.appendChild(dateRow);
            }

            if (blog.description) {
              const desc = document.createElement('p');
              desc.className = 'text-gray-600 dark:text-gray-400 mb-4 leading-relaxed';
              desc.textContent = blog.description;
              link.appendChild(desc);
            }

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.title = 'Remove Bookmark';
            removeBtn.setAttribute('aria-label', `Remove bookmark for ${title}`);
            removeBtn.className =
              'absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors z-10 cursor-pointer';
            removeBtn.appendChild(makeBookmarkFilledIcon());
            removeBtn.addEventListener('click', () => {
              void removeBookmark(db, user, slug);
            });

            card.appendChild(link);
            card.appendChild(removeBtn);
            grid.appendChild(card);
          }

          container.replaceChildren(grid);
        },
        (err) => {
          console.error('Bookmarks listener error:', err);
          renderMessage(
            container,
            'Could not load bookmarks',
            'Please refresh and try again.',
            { label: 'Go Home', href: '/' }
          );
        }
      );
    });
  } catch (err) {
    console.error('Firebase init failed in bookmarks:', err);
    renderMessage(
      container,
      'Could not connect',
      'Unable to initialize bookmarks service.',
      { label: 'Go Home', href: '/' }
    );
  }
}

void initBookmarks();
