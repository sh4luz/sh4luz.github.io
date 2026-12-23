import { showToast } from './toast';

function initNewsletterForms(): void {
  const forms = document.querySelectorAll<HTMLFormElement>('form[data-newsletter-form]');
  forms.forEach((form) => {
    if (form.dataset.bound === 'true') return;
    form.dataset.bound = 'true';

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const input = form.querySelector<HTMLInputElement>('input[type="email"]');
      const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      const email = input?.value.trim().toLowerCase() ?? '';
      if (!email || !button) return;

      const originalText = button.textContent ?? 'Subscribe';
      button.textContent = 'Saving...';
      button.disabled = true;

      try {
        const { initFirebase, setDoc, doc, serverTimestamp } = await import('./firebase');
        const { db } = await initFirebase();
        await setDoc(doc(db, 'subscribers', email), {
          email,
          createdAt: serverTimestamp(),
        });
        showToast('Subscribed successfully!', 'success');
        form.reset();
      } catch (err) {
        console.error('Subscription error:', err);
        showToast('Error subscribing. Try again.', 'error');
      } finally {
        button.textContent = originalText;
        button.disabled = false;
      }
    });
  });
}

initNewsletterForms();
