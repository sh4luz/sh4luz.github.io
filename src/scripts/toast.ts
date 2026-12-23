export type ToastType = 'success' | 'error' | 'info';

declare global {
  interface Window {
    showToast?: (message: string, type?: ToastType) => void;
  }
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function createIcon(type: ToastType): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'w-5 h-5 shrink-0');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('viewBox', '0 0 24 24');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('stroke-width', '2.5');

  if (type === 'error') {
    path.setAttribute('d', 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z');
  } else if (type === 'info') {
    path.setAttribute('d', 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z');
  } else {
    path.setAttribute('d', 'M5 13l4 4L19 7');
  }

  svg.appendChild(path);
  return svg;
}

export function showToast(message: string, type: ToastType = 'success'): void {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className =
      'fixed bottom-4 right-4 sm:bottom-8 sm:right-8 z-[100] flex flex-col gap-2 pointer-events-none';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  const bgColor =
    type === 'error'
      ? 'bg-red-500'
      : type === 'info'
        ? 'bg-blue-500'
        : 'bg-gray-900 dark:bg-gray-100';
  const textColor =
    type === 'error' || type === 'info'
      ? 'text-white'
      : 'text-white dark:text-gray-900';

  toast.className = `${bgColor} ${textColor} px-5 py-3.5 rounded-xl shadow-2xl text-xs font-bold tracking-widest uppercase transform transition-all duration-500 translate-y-12 opacity-0 flex items-center gap-3 pointer-events-auto max-w-sm w-full`;

  toast.appendChild(createIcon(type));
  const label = document.createElement('span');
  label.textContent = message;
  toast.appendChild(label);

  container.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-12', 'opacity-0');
    });
  });

  setTimeout(() => {
    toast.classList.add('translate-y-12', 'opacity-0');
    setTimeout(() => toast.remove(), 500);
  }, 3500);
}

window.showToast = showToast;
