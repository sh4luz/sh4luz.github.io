import {
  initFirebase,
  onAuthStateChanged,
  signInWithGoogle,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  getDoc,
  collection,
} from './firebase';
import { showToast } from './toast';
import type { User } from 'firebase/auth';
import type { Firestore, Unsubscribe } from 'firebase/firestore';

export function initInteractions(slug: string): void {
  const likeBtn = document.querySelector<HTMLButtonElement>('[data-like-btn]');
  const likeIcon = document.getElementById('btn-like-icon');
  const likeCount = document.getElementById('like-count');
  const bookmarkBtn = document.querySelector<HTMLButtonElement>('[data-bookmark-btn]');
  const bookmarkIcon = document.getElementById('btn-bookmark-icon');

  let currentUser: User | null = null;
  let db: Firestore | null = null;
  let unsubLikeState: Unsubscribe | null = null;
  let unsubBookmarkState: Unsubscribe | null = null;
  let unsubLikesCount: Unsubscribe | null = null;

  const setLikeActive = (active: boolean) => {
    if (!likeIcon) return;
    likeIcon.classList.toggle('text-red-500', active);
    likeIcon.classList.toggle('fill-current', active);
    likeIcon.classList.toggle('text-gray-400', !active);
  };

  const setBookmarkActive = (active: boolean) => {
    if (!bookmarkIcon) return;
    bookmarkIcon.classList.toggle('text-blue-500', active);
    bookmarkIcon.classList.toggle('fill-current', active);
    bookmarkIcon.classList.toggle('text-gray-400', !active);
  };

  const cleanupUserListeners = () => {
    unsubLikeState?.();
    unsubLikeState = null;
    unsubBookmarkState?.();
    unsubBookmarkState = null;
    setLikeActive(false);
    setBookmarkActive(false);
  };

  likeBtn?.addEventListener('click', async () => {
    if (!currentUser || !db) {
      showToast('Please sign in to like this post', 'error');
      try {
        await signInWithGoogle();
      } catch (err) {
        console.error('Sign in failed:', err);
      }
      return;
    }

    const likeDocRef = doc(db, 'postLikes', slug, 'likes', currentUser.uid);
    try {
      const snap = await getDoc(likeDocRef);
      if (snap.exists()) {
        await deleteDoc(likeDocRef);
      } else {
        await setDoc(likeDocRef, {
          userId: currentUser.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error('Error toggling like:', err);
      showToast('Could not update like.', 'error');
    }
  });

  bookmarkBtn?.addEventListener('click', async () => {
    if (!currentUser || !db) {
      showToast('Please sign in to bookmark this post', 'error');
      try {
        await signInWithGoogle();
      } catch (err) {
        console.error('Sign in failed:', err);
      }
      return;
    }

    const bookmarkDocRef = doc(db, 'users', currentUser.uid, 'bookmarks', slug);
    try {
      const snap = await getDoc(bookmarkDocRef);
      if (snap.exists()) {
        await deleteDoc(bookmarkDocRef);
        showToast('Bookmark removed');
      } else {
        await setDoc(bookmarkDocRef, {
          postSlug: slug,
          createdAt: serverTimestamp(),
        });
        showToast('Post bookmarked!');
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
      showToast('Could not update bookmark.', 'error');
    }
  });

  initFirebase()
    .then(({ auth, db: firestore }) => {
      db = firestore;

      unsubLikesCount?.();
      unsubLikesCount = onSnapshot(
        collection(db, 'postLikes', slug, 'likes'),
        (snapshot) => {
          if (likeCount) likeCount.textContent = String(snapshot.size);
        },
        (err) => {
          console.error('Likes count error:', err);
        }
      );

      onAuthStateChanged(auth, (user) => {
        currentUser = user;
        cleanupUserListeners();
        if (!user || !db) return;

        unsubLikeState = onSnapshot(
          doc(db, 'postLikes', slug, 'likes', user.uid),
          (snap) => setLikeActive(snap.exists()),
          (err) => console.error('Like state error:', err)
        );

        unsubBookmarkState = onSnapshot(
          doc(db, 'users', user.uid, 'bookmarks', slug),
          (snap) => setBookmarkActive(snap.exists()),
          (err) => console.error('Bookmark state error:', err)
        );
      });
    })
    .catch((err) => {
      console.error('Firebase init failed in interactions:', err);
    });
}
