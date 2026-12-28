import { getJsonCookie, setJsonCookie } from './cookies';
import { showToast } from './toast';

interface AudioPrefs {
  rate: number;
  volume: number;
  muted: boolean;
}

interface SavedPosition {
  time: number;
  updatedAt: number;
}

type ProgressMap = Record<string, SavedPosition>;

const PREFS_COOKIE = 'sg_audio_prefs';
const PROGRESS_COOKIE = 'sg_audio_progress';
const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];
const MAX_SAVED_POSTS = 10;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function isSameOriginUrl(url: string): boolean {
  try {
    return new URL(url, window.location.href).origin === window.location.origin;
  } catch {
    return false;
  }
}

export function initAudioPlayer(): void {
  const root = document.querySelector<HTMLElement>('[data-audio-player]');
  if (!root) return;

  const slug = root.dataset.slug ?? '';
  const audioSrc = (root.dataset.audioSrc ?? '').trim();
  const audio = root.querySelector<HTMLAudioElement>('[data-audio-el]');
  if (!audio || !audioSrc) return;

  const toggleBtn = root.querySelector<HTMLButtonElement>('[data-audio-toggle]');
  const panel = root.querySelector<HTMLElement>('[data-audio-panel]');
  const chevron = root.querySelector<SVGElement>('[data-audio-chevron]');
  const pillBadge = root.querySelector<HTMLElement>('[data-audio-pill-badge]');
  const metaJumpBtn = document.querySelector<HTMLButtonElement>('[data-meta-audio-jump]');
  const metaAudioLabel = document.querySelector<HTMLElement>('[data-meta-audio-label]');
  const playBtn = root.querySelector<HTMLButtonElement>('[data-audio-play]');
  const backBtn = root.querySelector<HTMLButtonElement>('[data-audio-back]');
  const fwdBtn = root.querySelector<HTMLButtonElement>('[data-audio-fwd]');
  const speedBtn = root.querySelector<HTMLButtonElement>('[data-audio-speed]');
  const muteBtn = root.querySelector<HTMLButtonElement>('[data-audio-mute]');
  const volumeInput = root.querySelector<HTMLInputElement>('[data-audio-volume]');
  const seekInput = root.querySelector<HTMLInputElement>('[data-audio-seek]');
  const progressFill = root.querySelector<HTMLElement>('[data-audio-progress-fill]');
  const bufferedBar = root.querySelector<HTMLElement>('[data-audio-buffered]');
  const statusEl = root.querySelector<HTMLElement>('[data-audio-status]');
  const streamTextEl = root.querySelector<HTMLElement>('[data-audio-stream-text]');
  const elapsedEl = root.querySelector<HTMLElement>('[data-audio-elapsed]');
  const totalEl = root.querySelector<HTMLElement>('[data-audio-total]');
  const timeToggleBtn = root.querySelector<HTMLButtonElement>('[data-audio-time-toggle]');
  const canvas = root.querySelector<HTMLCanvasElement>('[data-audio-visualizer]');
  const iconPlay = root.querySelector<SVGElement>('[data-icon-play]');
  const iconPause = root.querySelector<SVGElement>('[data-icon-pause]');
  const iconLoading = root.querySelector<HTMLElement>('[data-icon-loading]');
  const iconVol = root.querySelector<SVGElement>('[data-icon-vol]');
  const iconMuted = root.querySelector<SVGElement>('[data-icon-muted]');
  const resumeBar = root.querySelector<HTMLElement>('[data-audio-resume-bar]');
  const resumeLabel = root.querySelector<HTMLElement>('[data-audio-resume-label]');
  const resumeBtn = root.querySelector<HTMLButtonElement>('[data-audio-resume-btn]');
  const restartBtn = root.querySelector<HTMLButtonElement>('[data-audio-restart-btn]');

  const defaultLabel = statusEl?.textContent?.trim() || 'Listen to this article';

  const savedPrefs = getJsonCookie<Partial<AudioPrefs>>(PREFS_COOKIE);
  const prefs: AudioPrefs = {
    rate:
      typeof savedPrefs?.rate === 'number' && SPEEDS.includes(savedPrefs.rate)
        ? savedPrefs.rate
        : 1,
    volume:
      typeof savedPrefs?.volume === 'number' &&
      savedPrefs.volume >= 0 &&
      savedPrefs.volume <= 1
        ? savedPrefs.volume
        : 1,
    muted: Boolean(savedPrefs?.muted),
  };

  let showRemaining = false;
  let isBuffering = false;
  let isSeeking = false;
  let lastSavedSec = -1;
  let pendingSeekTime: number | null = null;
  let triedAnonymousCors = false;
  let corsAudioFallback = false;

  // Web Audio API real frequency/amplitude analyzer
  let audioCtx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let freqData: Uint8Array<ArrayBuffer> | null = null;
  let rafId: number | null = null;

  const barCount = 26;
  const barLevels = new Float32Array(barCount);

  function savePrefs(): void {
    setJsonCookie(PREFS_COOKIE, prefs, 365);
  }

  function savePosition(seconds: number, force = false): void {
    if (!slug) return;
    const rounded = Math.floor(seconds);
    if (!force && Math.abs(rounded - lastSavedSec) < 3) return;
    lastSavedSec = rounded;

    const map = getJsonCookie<ProgressMap>(PROGRESS_COOKIE) ?? {};
    const duration = audio?.duration ?? 0;
    const nearEnd = duration > 0 && duration - seconds < 5;

    if (rounded < 3 || nearEnd) {
      delete map[slug];
    } else {
      map[slug] = { time: rounded, updatedAt: Date.now() };
    }

    const entries = Object.entries(map)
      .sort((a, b) => (b[1].updatedAt ?? 0) - (a[1].updatedAt ?? 0))
      .slice(0, MAX_SAVED_POSTS);
    setJsonCookie(PROGRESS_COOKIE, Object.fromEntries(entries), 30);
  }

  function attachAudioSource(useCors: boolean): void {
    if (!audio) return;
    if (useCors) {
      audio.crossOrigin = 'anonymous';
      triedAnonymousCors = true;
    } else {
      audio.removeAttribute('crossorigin');
      corsAudioFallback = true;
    }
    audio.src = audioSrc;
    audio.playbackRate = prefs.rate;
    audio.volume = prefs.volume;
    audio.muted = prefs.muted;
  }

  function ensureAnalyser(): void {
    if (analyser || corsAudioFallback || !audio) return;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;

    try {
      audioCtx = new Ctx();
      const source = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.76;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch {
      corsAudioFallback = true;
      analyser = null;
    }
  }

  function updateBufferedBar(): void {
    if (!audio || !bufferedBar) return;
    const dur = audio.duration;
    if (!Number.isFinite(dur) || dur <= 0 || audio.buffered.length === 0) {
      bufferedBar.style.width = '0%';
      return;
    }
    const end = audio.buffered.end(audio.buffered.length - 1);
    const pct = Math.min(100, (end / dur) * 100);
    bufferedBar.style.width = `${pct.toFixed(1)}%`;
  }

  function updateUI(): void {
    if (!audio) return;
    const dur = audio.duration;
    const cur = audio.currentTime;
    const hasDuration = Number.isFinite(dur) && dur > 0;
    const pct = hasDuration ? Math.min(100, (cur / dur) * 100) : 0;

    if (elapsedEl) elapsedEl.textContent = formatTime(cur);
    if (totalEl) {
      totalEl.textContent = !hasDuration
        ? '--:--'
        : showRemaining
          ? `-${formatTime(Math.max(0, dur - cur))}`
          : formatTime(dur);
    }

    if (!isSeeking) {
      if (progressFill) progressFill.style.width = `${pct.toFixed(2)}%`;
      if (seekInput) seekInput.value = String(Math.round(pct * 10));
    }

    const playing = !audio.paused && !audio.ended;
    if (pillBadge) {
      if (playing) {
        pillBadge.textContent = formatTime(cur);
        pillBadge.classList.remove('hidden');
      } else if (hasDuration && cur > 0 && !audio.ended) {
        pillBadge.textContent = formatTime(cur);
        pillBadge.classList.remove('hidden');
      } else if (hasDuration) {
        pillBadge.textContent = formatTime(dur);
        pillBadge.classList.remove('hidden');
      }
    }
    if (metaAudioLabel && hasDuration) {
      metaAudioLabel.textContent = `${formatTime(dur)} listen`;
    }
    if (iconPlay) iconPlay.classList.toggle('hidden', playing || isBuffering);
    if (iconPause) iconPause.classList.toggle('hidden', !playing || isBuffering);
    if (iconLoading) iconLoading.classList.toggle('hidden', !isBuffering);

    if (playBtn) {
      playBtn.setAttribute('aria-label', playing ? 'Pause audio' : 'Play audio');
    }

    if (statusEl) {
      if (isBuffering) {
        statusEl.textContent = 'Buffering stream...';
      } else if (playing) {
        statusEl.textContent = defaultLabel;
      } else if (cur > 0 && !audio.ended) {
        statusEl.textContent = 'Paused';
      } else {
        statusEl.textContent = defaultLabel;
      }
    }

    if (streamTextEl) {
      streamTextEl.textContent = isBuffering ? 'Buffering' : playing ? 'Streaming' : 'Stream';
    }

    if (speedBtn) speedBtn.textContent = `${prefs.rate}x`;
    if (volumeInput) volumeInput.value = String(prefs.muted ? 0 : prefs.volume);
    const effectivelyMuted = prefs.muted || prefs.volume === 0;
    if (iconVol) iconVol.classList.toggle('hidden', effectivelyMuted);
    if (iconMuted) iconMuted.classList.toggle('hidden', !effectivelyMuted);
  }

  function drawVisualizer(): void {
    if (!canvas || !audio) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.classList.contains('dark');
    const activeColor = isDark ? '#60a5fa' : '#111827';
    const idleColor = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(17,24,39,0.18)';

    const playing = !audio.paused && !audio.ended && !isBuffering;
    const gap = 2.5;
    const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);

    let hasRealFreq = false;
    if (playing && analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      // Verify we received real non-zero frequency energy (guards against CORS-tainted zeroed output)
      let sum = 0;
      for (let i = 0; i < freqData.length; i += 1) sum += freqData[i];
      if (sum > 0) hasRealFreq = true;
    }

    const now = performance.now();
    for (let i = 0; i < barCount; i += 1) {
      let target = 0.1;

      if (playing && hasRealFreq && freqData) {
        // Focus on human voice band (lower-to-mid FFT bins) so speech pitch/level movement is vivid
        const binIndex = Math.min(
          freqData.length - 1,
          Math.floor((i / barCount) * (freqData.length * 0.72))
        );
        const normalized = freqData[binIndex] / 255;
        target = Math.max(0.12, Math.pow(normalized, 0.85));
      } else if (playing) {
        const center = 1 - Math.abs((i - (barCount - 1) / 2) / ((barCount - 1) / 2)) * 0.5;
        const wave =
          0.45 +
          0.3 * Math.sin(now * 0.012 * prefs.rate + i * 0.6) +
          0.25 * Math.cos(now * 0.021 + i * 1.1);
        target = Math.max(0.12, Math.min(0.95, wave * center));
      }

      barLevels[i] += (target - barLevels[i]) * 0.28;

      const barH = Math.max(3, barLevels[i] * (h - 4));
      const x = i * (barW + gap);
      const y = (h - barH) / 2;

      ctx.fillStyle = playing ? activeColor : idleColor;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, barW / 2);
      ctx.fill();
    }

    if (playing || barLevels.some((v) => v > 0.12)) {
      rafId = window.requestAnimationFrame(drawVisualizer);
    } else {
      rafId = null;
    }
  }

  function startVisualizer(): void {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(drawVisualizer);
    }
  }

  async function togglePlay(): Promise<void> {
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      savePosition(audio.currentTime, true);
      updateUI();
      return;
    }

    ensureAnalyser();
    if (audioCtx?.state === 'suspended') {
      await audioCtx.resume().catch(() => {});
    }

    resumeBar?.classList.add('hidden');
    try {
      await audio.play();
      startVisualizer();
    } catch {
      showToast('Could not start audio playback.', 'error');
    }
    updateUI();
  }

  function seekToSeconds(sec: number): void {
    if (!audio) return;
    const dur = audio.duration;
    if (!Number.isFinite(dur) || dur <= 0) {
      pendingSeekTime = Math.max(0, sec);
      return;
    }
    audio.currentTime = Math.max(0, Math.min(dur, sec));
    savePosition(audio.currentTime, true);
    updateUI();
  }

  // Attach streaming audio source (prefer CORS-enabled for real AnalyserNode spectrum)
  attachAudioSource(isSameOriginUrl(audioSrc) || !corsAudioFallback);

  audio.addEventListener('error', () => {
    // If an external host lacks CORS headers, retry cleanly without crossorigin so playback still works
    if (triedAnonymousCors && !corsAudioFallback && !isSameOriginUrl(audioSrc)) {
      const resumeAt = audio.currentTime || pendingSeekTime || 0;
      attachAudioSource(false);
      if (resumeAt > 0) pendingSeekTime = resumeAt;
      audio.load();
      return;
    }
    isBuffering = false;
    updateUI();
    showToast('Audio file could not be streamed.', 'error');
  });

  audio.addEventListener('loadedmetadata', () => {
    audio.playbackRate = prefs.rate;
    if (pendingSeekTime !== null && Number.isFinite(audio.duration)) {
      audio.currentTime = Math.min(audio.duration, pendingSeekTime);
      pendingSeekTime = null;
    }
    updateBufferedBar();
    updateUI();
  });

  audio.addEventListener('progress', updateBufferedBar);
  audio.addEventListener('waiting', () => {
    isBuffering = true;
    updateUI();
  });
  audio.addEventListener('canplay', () => {
    isBuffering = false;
    updateUI();
  });
  audio.addEventListener('playing', () => {
    isBuffering = false;
    startVisualizer();
    updateUI();
  });
  audio.addEventListener('pause', () => {
    isBuffering = false;
    savePosition(audio.currentTime, true);
    updateUI();
  });
  audio.addEventListener('timeupdate', () => {
    updateBufferedBar();
    updateUI();
    if (!audio.paused) {
      savePosition(audio.currentTime);
    }
  });
  audio.addEventListener('ended', () => {
    isBuffering = false;
    savePosition(0, true);
    updateUI();
  });

  toggleBtn?.addEventListener('click', () => {
    if (!panel) return;
    const nextOpen = panel.hidden;
    panel.hidden = !nextOpen;
    toggleBtn.setAttribute('aria-expanded', String(nextOpen));
    chevron?.classList.toggle('rotate-180', nextOpen);
    if (nextOpen) {
      drawVisualizer();
    }
  });

  metaJumpBtn?.addEventListener('click', () => {
    if (panel && panel.hidden) {
      panel.hidden = false;
      toggleBtn?.setAttribute('aria-expanded', 'true');
      chevron?.classList.add('rotate-180');
      drawVisualizer();
    }
    root.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (audio.paused) {
      void togglePlay();
    }
  });

  playBtn?.addEventListener('click', () => void togglePlay());
  backBtn?.addEventListener('click', () => seekToSeconds(audio.currentTime - 15));
  fwdBtn?.addEventListener('click', () => seekToSeconds(audio.currentTime + 15));

  timeToggleBtn?.addEventListener('click', () => {
    showRemaining = !showRemaining;
    updateUI();
  });

  speedBtn?.addEventListener('click', () => {
    const idx = SPEEDS.indexOf(prefs.rate);
    prefs.rate = SPEEDS[(idx + 1) % SPEEDS.length];
    audio.playbackRate = prefs.rate;
    savePrefs();
    updateUI();
  });

  muteBtn?.addEventListener('click', () => {
    prefs.muted = !prefs.muted;
    if (!prefs.muted && prefs.volume === 0) prefs.volume = 0.8;
    audio.muted = prefs.muted;
    audio.volume = prefs.volume;
    savePrefs();
    updateUI();
  });

  volumeInput?.addEventListener('input', () => {
    const val = Number(volumeInput.value);
    prefs.volume = Number.isFinite(val) ? Math.max(0, Math.min(1, val)) : 1;
    prefs.muted = prefs.volume === 0;
    audio.volume = prefs.volume;
    audio.muted = prefs.muted;
    savePrefs();
    updateUI();
  });

  seekInput?.addEventListener('input', () => {
    isSeeking = true;
    const pct = Number(seekInput.value) / 10;
    if (progressFill) progressFill.style.width = `${pct.toFixed(2)}%`;
    if (Number.isFinite(audio.duration) && audio.duration > 0 && elapsedEl) {
      elapsedEl.textContent = formatTime((pct / 100) * audio.duration);
    }
  });

  seekInput?.addEventListener('change', () => {
    const pct = Number(seekInput.value) / 1000;
    isSeeking = false;
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      seekToSeconds(pct * audio.duration);
    }
  });

  // Restore saved timestamp from cookie if user previously listened to this post
  if (slug) {
    const map = getJsonCookie<ProgressMap>(PROGRESS_COOKIE);
    const saved = map?.[slug];
    if (saved && saved.time >= 3) {
      if (pillBadge) {
        pillBadge.textContent = formatTime(saved.time);
        pillBadge.classList.remove('hidden');
      }
      if (resumeLabel) {
        resumeLabel.textContent = `Continue from ${formatTime(saved.time)}`;
      }
      resumeBar?.classList.remove('hidden');

      resumeBtn?.addEventListener('click', async () => {
        resumeBar?.classList.add('hidden');
        seekToSeconds(saved.time);
        await togglePlay();
      });

      restartBtn?.addEventListener('click', async () => {
        resumeBar?.classList.add('hidden');
        savePosition(0, true);
        seekToSeconds(0);
        await togglePlay();
      });
    }
  }

  window.addEventListener('pagehide', () => {
    if (audio.currentTime > 0) {
      savePosition(audio.currentTime, true);
    }
  });

  updateUI();
  drawVisualizer();
}
