import {
  initFirebase,
  onAuthStateChanged,
  signInWithGoogle,
  signOutUser,
  collection,
  addDoc,
  query,
  onSnapshot,
  orderBy,
  deleteDoc,
  updateDoc,
  doc,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  getDoc,
} from './firebase';
import { SITE } from '../config/site';
import { showToast } from './toast';
import type { User } from 'firebase/auth';
import type { Firestore, Unsubscribe } from 'firebase/firestore';

type SortMode = 'newest' | 'oldest' | 'top';

interface CommentRecord {
  id: string;
  text: string;
  userId: string;
  userName: string;
  userPhoto: string;
  createdAt?: { toDate?: () => Date; seconds?: number } | string | number;
  parentId?: string | null;
  adminHearted?: boolean;
  likedBy?: string[];
  dislikedBy?: string[];
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const ADMIN_EMAILS: readonly string[] = SITE.adminEmails;

function isSafeImageUrl(raw: string | null | undefined): string {
  if (!raw) return '';
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function makeSvg(
  className: string,
  pathD: string,
  options: { fill?: string; stroke?: string; strokeWidth?: string } = {}
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', options.fill ?? 'none');
  if (options.stroke !== 'none') {
    svg.setAttribute('stroke', options.stroke ?? 'currentColor');
  }
  const path = document.createElementNS(SVG_NS, 'path');
  if (options.stroke !== 'none') {
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('stroke-width', options.strokeWidth ?? '1.5');
  }
  path.setAttribute('d', pathD);
  svg.appendChild(path);
  return svg;
}

function makeAvatar(src: string | null | undefined, alt: string, sizeClass: string): HTMLElement {
  const safeSrc = isSafeImageUrl(src);
  if (safeSrc) {
    const img = document.createElement('img');
    img.src = safeSrc;
    img.alt = alt;
    img.referrerPolicy = 'no-referrer';
    img.className = `${sizeClass} rounded-full shrink-0 object-cover bg-gray-200 dark:bg-[#272727]`;
    return img;
  }

  const fallback = document.createElement('div');
  fallback.className = `${sizeClass} rounded-full bg-gray-200 dark:bg-[#272727] flex items-center justify-center text-gray-500 shrink-0`;
  fallback.appendChild(
    makeSvg(
      'w-5 h-5',
      'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      { strokeWidth: '2' }
    )
  );
  return fallback;
}

function getCommentTimestampMs(createdAt: CommentRecord['createdAt']): number {
  if (!createdAt) return 0;
  if (typeof createdAt === 'object') {
    if (typeof createdAt.toDate === 'function') {
      return createdAt.toDate().getTime();
    }
    if (typeof createdAt.seconds === 'number') {
      return createdAt.seconds * 1000;
    }
    return 0;
  }
  const parsed = new Date(createdAt).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatCommentDate(createdAt: CommentRecord['createdAt']): string {
  const ms = getCommentTimestampMs(createdAt);
  if (!ms) return 'Just now';
  return new Date(ms).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function autoResizeTextarea(el: HTMLTextAreaElement): void {
  el.style.height = '';
  el.style.height = `${el.scrollHeight}px`;
}

export function initComments(containerId: string, slug: string): void {
  const container = document.getElementById(containerId);
  if (!container) return;

  let currentUser: User | null = null;
  let db: Firestore | null = null;
  let comments: CommentRecord[] = [];
  let sortMode: SortMode = 'newest';
  let unsubComments: Unsubscribe | null = null;
  let isLoaded = false;

  const section = document.createElement('div');
  section.className = 'mt-16 pt-8 border-t border-gray-200 dark:border-gray-800';

  const header = document.createElement('div');
  header.className = 'flex items-center gap-6 mb-6 flex-wrap';

  const heading = document.createElement('h3');
  heading.className = 'text-xl font-bold text-gray-900 dark:text-gray-100';
  const countSpan = document.createElement('span');
  countSpan.textContent = '0';
  heading.appendChild(countSpan);
  heading.appendChild(document.createTextNode(' Comments'));

  const sortBtn = document.createElement('button');
  sortBtn.type = 'button';
  sortBtn.className =
    'flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-[#272727] px-3 py-1.5 rounded-full transition cursor-pointer';
  const sortLabel = document.createElement('span');
  const updateSortLabel = () => {
    const labels: Record<SortMode, string> = {
      newest: 'Sort: Newest',
      oldest: 'Sort: Oldest',
      top: 'Sort: Top',
    };
    sortLabel.textContent = labels[sortMode];
  };
  updateSortLabel();
  sortBtn.appendChild(
    makeSvg(
      'w-5 h-5',
      'M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12',
      { strokeWidth: '2' }
    )
  );
  sortBtn.appendChild(sortLabel);
  sortBtn.addEventListener('click', () => {
    const order: SortMode[] = ['newest', 'oldest', 'top'];
    sortMode = order[(order.indexOf(sortMode) + 1) % order.length];
    updateSortLabel();
    renderList();
  });

  header.appendChild(heading);
  header.appendChild(sortBtn);

  const composerSlot = document.createElement('div');
  const listSlot = document.createElement('div');
  listSlot.className = 'space-y-6 pb-12';

  const loadingEl = document.createElement('div');
  loadingEl.className = 'text-gray-500 font-bold text-sm animate-pulse';
  loadingEl.textContent = 'Loading comments...';
  listSlot.appendChild(loadingEl);

  section.appendChild(header);
  section.appendChild(composerSlot);
  section.appendChild(listSlot);
  container.replaceChildren(section);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Login failed:', err);
      const message = err instanceof Error ? err.message : 'Unable to sign in';
      showToast(`Login failed: ${message}`, 'error');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const isAdminUser = () =>
    Boolean(currentUser?.email && ADMIN_EMAILS.includes(currentUser.email));

  const submitNewComment = async (text: string, parentId: string | null): Promise<boolean> => {
    if (!currentUser || !db) {
      await handleSignIn();
      return false;
    }
    const trimmed = text.trim();
    if (!trimmed) return false;
    if (trimmed.length > 2000) {
      showToast(parentId ? 'Reply is too long!' : 'Comment is too long!', 'error');
      return false;
    }

    try {
      await addDoc(collection(db, 'postComments', slug, 'comments'), {
        text: trimmed,
        userId: currentUser.uid,
        userName: currentUser.displayName || 'Anonymous',
        userPhoto: currentUser.photoURL || '',
        createdAt: serverTimestamp(),
        parentId,
        adminHearted: false,
        likedBy: [],
        dislikedBy: [],
      });
      return true;
    } catch (err) {
      console.error('Error submitting comment:', err);
      const message = err instanceof Error ? err.message : 'Unknown error';
      showToast(`Error: ${message}`, 'error');
      return false;
    }
  };

  const renderComposer = () => {
    composerSlot.replaceChildren();
    const row = document.createElement('div');
    row.className = 'flex gap-4 mb-8';

    if (currentUser) {
      row.appendChild(makeAvatar(currentUser.photoURL, 'Profile', 'w-10 h-10'));

      const body = document.createElement('div');
      body.className = 'flex-grow';

      const textarea = document.createElement('textarea');
      textarea.placeholder = 'Add a comment...';
      textarea.rows = 1;
      textarea.className =
        'w-full border-b border-gray-300 dark:border-gray-700 bg-transparent text-gray-900 dark:text-gray-100 py-1 text-sm focus:border-gray-900 dark:focus:border-gray-100 outline-none transition-all resize-none';

      const controls = document.createElement('div');
      controls.className = 'flex justify-between items-center mt-2';

      const signOutBtn = document.createElement('button');
      signOutBtn.type = 'button';
      signOutBtn.textContent = 'Sign out';
      signOutBtn.className =
        'text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 transition-colors cursor-pointer';
      signOutBtn.addEventListener('click', () => {
        void handleSignOut();
      });

      const actions = document.createElement('div');
      actions.className = 'gap-2 hidden';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.className =
        'text-gray-900 dark:text-gray-100 px-4 py-2 rounded-full hover:bg-gray-200 dark:hover:bg-[#272727] text-sm font-bold transition cursor-pointer';
      cancelBtn.addEventListener('click', () => {
        textarea.value = '';
        textarea.style.height = '';
        actions.classList.add('hidden');
        actions.classList.remove('flex');
      });

      const submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.textContent = 'Comment';
      submitBtn.className =
        'bg-[#0f0f0f] dark:bg-[#3ea6ff] text-white dark:text-[#0f0f0f] px-4 py-2 rounded-full text-sm font-bold hover:bg-gray-800 dark:hover:bg-[#65b8ff] transition cursor-pointer';
      submitBtn.addEventListener('click', async () => {
        const text = textarea.value;
        if (!text.trim()) return;
        submitBtn.disabled = true;
        const ok = await submitNewComment(text, null);
        submitBtn.disabled = false;
        if (ok) {
          textarea.value = '';
          textarea.style.height = '';
          actions.classList.add('hidden');
          actions.classList.remove('flex');
        }
      });

      textarea.addEventListener('focus', () => {
        actions.classList.remove('hidden');
        actions.classList.add('flex');
      });
      textarea.addEventListener('input', () => autoResizeTextarea(textarea));

      actions.appendChild(cancelBtn);
      actions.appendChild(submitBtn);
      controls.appendChild(signOutBtn);
      controls.appendChild(actions);
      body.appendChild(textarea);
      body.appendChild(controls);
      row.appendChild(body);
    } else {
      row.appendChild(makeAvatar(null, 'Guest', 'w-10 h-10'));

      const body = document.createElement('div');
      body.className = 'flex-grow';

      const textarea = document.createElement('textarea');
      textarea.readOnly = true;
      textarea.placeholder = 'Add a comment...';
      textarea.rows = 1;
      textarea.className =
        'w-full border-b border-gray-300 dark:border-gray-700 bg-transparent text-gray-900 dark:text-gray-100 py-1 text-sm focus:border-gray-900 dark:focus:border-gray-100 outline-none cursor-text resize-none';
      textarea.addEventListener('click', () => {
        void handleSignIn();
      });

      const actions = document.createElement('div');
      actions.className = 'flex justify-end mt-2';

      const signInBtn = document.createElement('button');
      signInBtn.type = 'button';
      signInBtn.textContent = 'Sign in to comment';
      signInBtn.className =
        'bg-[#0f0f0f] dark:bg-[#3ea6ff] text-white dark:text-[#0f0f0f] px-4 py-2 rounded-full text-sm font-bold transition hover:bg-gray-800 dark:hover:bg-[#65b8ff] cursor-pointer';
      signInBtn.addEventListener('click', () => {
        void handleSignIn();
      });

      actions.appendChild(signInBtn);
      body.appendChild(textarea);
      body.appendChild(actions);
      row.appendChild(body);
    }

    composerSlot.appendChild(row);
  };

  const toggleReaction = async (commentId: string, field: 'likedBy' | 'dislikedBy') => {
    if (!currentUser || !db) {
      showToast(
        field === 'likedBy'
          ? 'Please sign in to like comments'
          : 'Please sign in to dislike comments',
        'error'
      );
      return;
    }
    const otherField = field === 'likedBy' ? 'dislikedBy' : 'likedBy';
    const ref = doc(db, 'postComments', slug, 'comments', commentId);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) return;
      const data = snap.data() as { likedBy?: string[]; dislikedBy?: string[] };
      const list = Array.isArray(data[field]) ? data[field] : [];
      if (list.includes(currentUser.uid)) {
        await updateDoc(ref, { [field]: arrayRemove(currentUser.uid) });
      } else {
        await updateDoc(ref, {
          [field]: arrayUnion(currentUser.uid),
          [otherField]: arrayRemove(currentUser.uid),
        });
      }
    } catch (err) {
      console.error('Error toggling comment reaction:', err);
      showToast('Could not update reaction.', 'error');
    }
  };

  const toggleAdminHeart = async (commentId: string, currentValue: boolean) => {
    if (!currentUser || !db || !isAdminUser()) return;
    try {
      await updateDoc(doc(db, 'postComments', slug, 'comments', commentId), {
        adminHearted: !currentValue,
      });
    } catch (err) {
      console.error('Error toggling heart:', err);
      showToast('Could not update heart.', 'error');
    }
  };

  const deleteComment = async (commentId: string) => {
    if (!currentUser || !db) return;
    try {
      await deleteDoc(doc(db, 'postComments', slug, 'comments', commentId));
    } catch (err) {
      console.error('Error deleting comment:', err);
      showToast('Could not delete comment.', 'error');
    }
  };

  const buildCommentNode = (comment: CommentRecord, isReply: boolean): HTMLElement => {
    const row = document.createElement('div');
    row.className = `flex gap-4 group ${isReply ? 'mt-4' : ''}`;

    const avatarSize = isReply ? 'w-6 h-6 sm:w-8 sm:h-8' : 'w-10 h-10';
    row.appendChild(makeAvatar(comment.userPhoto, comment.userName || 'User', avatarSize));

    const content = document.createElement('div');
    content.className = 'flex-grow min-w-0';

    const meta = document.createElement('div');
    meta.className = 'flex items-center gap-2 mb-1 flex-wrap';

    const handle = document.createElement('span');
    const cleanName = (comment.userName || 'Anonymous').replace(/\s+/g, '');
    const isOwner = Boolean(currentUser && currentUser.uid === comment.userId);
    const adminViewer = isAdminUser();
    const canDelete = isOwner || adminViewer;

    handle.className = 'font-bold text-[13px] text-gray-900 dark:text-gray-100 truncate';
    handle.textContent = `@${cleanName}`;

    const dateEl = document.createElement('span');
    dateEl.className = 'text-[12px] text-gray-500 dark:text-[#aaaaaa] shrink-0';
    dateEl.textContent = formatCommentDate(comment.createdAt);

    meta.appendChild(handle);
    meta.appendChild(dateEl);

    const textEl = document.createElement('p');
    textEl.className =
      'text-gray-900 dark:text-[#f1f1f1] text-[14px] whitespace-pre-wrap leading-relaxed mb-2 break-words';
    textEl.textContent = comment.text || '';

    const actions = document.createElement('div');
    actions.className = 'flex items-center gap-1 sm:gap-3 text-gray-600 dark:text-[#aaaaaa]';

    const likedBy = Array.isArray(comment.likedBy) ? comment.likedBy : [];
    const dislikedBy = Array.isArray(comment.dislikedBy) ? comment.dislikedBy : [];
    const isLiked = Boolean(currentUser && likedBy.includes(currentUser.uid));
    const isDisliked = Boolean(currentUser && dislikedBy.includes(currentUser.uid));

    const likeWrap = document.createElement('div');
    likeWrap.className = 'flex items-center gap-1';

    const likeBtn = document.createElement('button');
    likeBtn.type = 'button';
    likeBtn.setAttribute('aria-label', 'Like comment');
    likeBtn.className = `hover:bg-gray-100 dark:hover:bg-[#272727] p-2 rounded-full transition cursor-pointer ${
      isLiked ? 'text-gray-900 dark:text-white' : ''
    }`;
    likeBtn.appendChild(
      makeSvg(
        `w-4 h-4 ${isLiked ? 'fill-current' : 'fill-none'}`,
        'M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.514'
      )
    );
    likeBtn.addEventListener('click', () => {
      void toggleReaction(comment.id, 'likedBy');
    });

    const likeCount = document.createElement('span');
    likeCount.className = 'text-[12px] min-w-[12px]';
    likeCount.textContent = likedBy.length > 0 ? String(likedBy.length) : '';

    likeWrap.appendChild(likeBtn);
    likeWrap.appendChild(likeCount);
    actions.appendChild(likeWrap);

    const dislikeBtn = document.createElement('button');
    dislikeBtn.type = 'button';
    dislikeBtn.setAttribute('aria-label', 'Dislike comment');
    dislikeBtn.className = `hover:bg-gray-100 dark:hover:bg-[#272727] p-2 rounded-full transition cursor-pointer ${
      isDisliked ? 'text-gray-900 dark:text-white' : ''
    }`;
    dislikeBtn.appendChild(
      makeSvg(
        `w-4 h-4 ${isDisliked ? 'fill-current' : 'fill-none'}`,
        'M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.514'
      )
    );
    dislikeBtn.addEventListener('click', () => {
      void toggleReaction(comment.id, 'dislikedBy');
    });
    actions.appendChild(dislikeBtn);

    let replyBox: HTMLDivElement | null = null;
    if (!isReply) {
      const replyBtn = document.createElement('button');
      replyBtn.type = 'button';
      replyBtn.textContent = 'Reply';
      replyBtn.className =
        'text-[12px] font-bold hover:bg-gray-100 dark:hover:bg-[#272727] px-3 py-1.5 rounded-full transition ml-1 cursor-pointer';
      replyBtn.addEventListener('click', () => {
        if (!currentUser) {
          void handleSignIn();
          return;
        }
        if (!replyBox) return;
        const willShow = replyBox.classList.contains('hidden');
        replyBox.classList.toggle('hidden', !willShow);
        if (willShow) {
          replyBox.querySelector('textarea')?.focus();
        }
      });
      actions.appendChild(replyBtn);

      replyBox = document.createElement('div');
      replyBox.className = 'hidden mt-4';

      const replyRow = document.createElement('div');
      replyRow.className = 'flex gap-4';
      replyRow.appendChild(makeAvatar(currentUser?.photoURL, 'Reply profile', 'w-6 h-6 sm:w-8 sm:h-8'));

      const replyBody = document.createElement('div');
      replyBody.className = 'flex-grow';

      const replyInput = document.createElement('textarea');
      replyInput.placeholder = 'Add a reply...';
      replyInput.rows = 1;
      replyInput.className =
        'w-full border-b border-gray-300 dark:border-gray-700 bg-transparent text-gray-900 dark:text-gray-100 py-1 text-sm focus:border-gray-900 dark:focus:border-gray-100 outline-none transition-all resize-none';
      replyInput.addEventListener('input', () => autoResizeTextarea(replyInput));

      const replyActions = document.createElement('div');
      replyActions.className = 'flex gap-2 mt-2 justify-end';

      const cancelReply = document.createElement('button');
      cancelReply.type = 'button';
      cancelReply.textContent = 'Cancel';
      cancelReply.className =
        'text-gray-900 dark:text-gray-100 px-4 py-2 rounded-full hover:bg-gray-200 dark:hover:bg-[#272727] text-sm font-bold transition cursor-pointer';
      cancelReply.addEventListener('click', () => {
        replyInput.value = '';
        replyInput.style.height = '';
        replyBox?.classList.add('hidden');
      });

      const sendReply = document.createElement('button');
      sendReply.type = 'button';
      sendReply.textContent = 'Reply';
      sendReply.className =
        'bg-[#0f0f0f] dark:bg-[#3ea6ff] text-white dark:text-[#0f0f0f] px-4 py-2 rounded-full text-sm font-bold transition hover:bg-gray-800 dark:hover:bg-[#65b8ff] cursor-pointer';
      sendReply.addEventListener('click', async () => {
        if (!replyInput.value.trim()) return;
        sendReply.disabled = true;
        const ok = await submitNewComment(replyInput.value, comment.id);
        sendReply.disabled = false;
        if (ok) {
          replyInput.value = '';
          replyInput.style.height = '';
          replyBox?.classList.add('hidden');
        }
      });

      replyActions.appendChild(cancelReply);
      replyActions.appendChild(sendReply);
      replyBody.appendChild(replyInput);
      replyBody.appendChild(replyActions);
      replyRow.appendChild(replyBody);
      replyBox.appendChild(replyRow);
    }

    const isHearted = comment.adminHearted === true;
    if (adminViewer) {
      const heartBtn = document.createElement('button');
      heartBtn.type = 'button';
      heartBtn.title = isHearted ? 'Remove Heart' : 'Give Heart';
      heartBtn.className = `text-[10px] font-bold uppercase flex items-center gap-1 transition-colors cursor-pointer ${
        isHearted
          ? 'text-red-500 hover:text-red-600'
          : 'text-gray-400 hover:text-red-500'
      }`;
      heartBtn.appendChild(
        makeSvg(
          `w-4 h-4 ${isHearted ? 'fill-current' : 'fill-none'}`,
          'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
          { strokeWidth: '2' }
        )
      );
      heartBtn.appendChild(document.createTextNode(' Love'));
      heartBtn.addEventListener('click', () => {
        void toggleAdminHeart(comment.id, isHearted);
      });
      actions.appendChild(heartBtn);
    } else if (isHearted) {
      const badge = document.createElement('span');
      badge.title = 'Admin Loved this';
      badge.className = 'text-[10px] font-bold uppercase flex items-center gap-1 text-red-500';
      badge.appendChild(
        makeSvg(
          'w-3 h-3 fill-current',
          'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
          { fill: 'currentColor', stroke: 'none' }
        )
      );
      actions.appendChild(badge);
    }

    content.appendChild(meta);
    content.appendChild(textEl);
    content.appendChild(actions);
    if (replyBox) content.appendChild(replyBox);
    row.appendChild(content);

    if (canDelete) {
      const delWrap = document.createElement('div');
      delWrap.className = 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity';
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.title = 'Delete';
      delBtn.setAttribute('aria-label', 'Delete comment');
      delBtn.className =
        'p-2 hover:bg-gray-100 dark:hover:bg-[#272727] rounded-full text-gray-500 hover:text-red-500 transition cursor-pointer';
      delBtn.appendChild(
        makeSvg(
          'w-5 h-5',
          'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
        )
      );
      delBtn.addEventListener('click', () => {
        void deleteComment(comment.id);
      });
      delWrap.appendChild(delBtn);
      row.appendChild(delWrap);
    }

    return row;
  };

  const renderList = () => {
    if (!isLoaded) return;
    countSpan.textContent = String(comments.length);

    if (comments.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'text-gray-500 italic text-sm';
      empty.textContent = 'No comments yet. Be the first to share your thoughts!';
      listSlot.replaceChildren(empty);
      return;
    }

    const parents = comments.filter((c) => !c.parentId);
    const replies = comments.filter((c) => Boolean(c.parentId));

    parents.sort((a, b) => {
      if (sortMode === 'oldest') {
        return getCommentTimestampMs(a.createdAt) - getCommentTimestampMs(b.createdAt);
      }
      if (sortMode === 'top') {
        const diff = (b.likedBy?.length ?? 0) - (a.likedBy?.length ?? 0);
        if (diff !== 0) return diff;
      }
      return getCommentTimestampMs(b.createdAt) - getCommentTimestampMs(a.createdAt);
    });

    const fragment = document.createDocumentFragment();

    for (const parent of parents) {
      fragment.appendChild(buildCommentNode(parent, false));

      const childReplies = replies
        .filter((r) => r.parentId === parent.id)
        .sort((a, b) => getCommentTimestampMs(a.createdAt) - getCommentTimestampMs(b.createdAt));

      if (childReplies.length > 0) {
        const repliesWrap = document.createElement('div');
        repliesWrap.className = 'mt-2 space-y-2 ml-8 sm:ml-14';
        for (const reply of childReplies) {
          repliesWrap.appendChild(buildCommentNode(reply, true));
        }
        fragment.appendChild(repliesWrap);
      }
    }

    listSlot.replaceChildren(fragment);
  };

  renderComposer();

  initFirebase()
    .then(({ auth, db: firestore }) => {
      db = firestore;

      onAuthStateChanged(auth, (user) => {
        currentUser = user;
        renderComposer();
        renderList();
      });

      const commentsQuery = query(
        collection(db, 'postComments', slug, 'comments'),
        orderBy('createdAt', 'desc')
      );

      unsubComments?.();
      unsubComments = onSnapshot(
        commentsQuery,
        (snapshot) => {
          comments = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<CommentRecord, 'id'>),
          }));
          isLoaded = true;
          renderList();
        },
        (err) => {
          console.error('Comments error:', err);
          const errEl = document.createElement('div');
          errEl.className = 'text-red-500 text-sm';
          errEl.textContent = 'Could not load comments right now.';
          listSlot.replaceChildren(errEl);
        }
      );
    })
    .catch((err) => {
      console.error('Firebase init failed in comments:', err);
    });
}
