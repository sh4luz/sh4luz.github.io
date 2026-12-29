import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const durationCache = new Map<string, number | null>();

const BITRATES_V1_L1 = [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, 0];
const BITRATES_V1_L2 = [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384, 0];
const BITRATES_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
const BITRATES_V2_L1 = [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256, 0];
const BITRATES_V2_L23 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];

const SAMPLE_RATES: Record<number, number[]> = {
  3: [44100, 48000, 32000, 0], // MPEG 1
  2: [22050, 24000, 16000, 0], // MPEG 2
  0: [11025, 12000, 8000, 0], // MPEG 2.5
};

function getBitrateKbps(versionBits: number, layerBits: number, bitrateIdx: number): number {
  if (versionBits === 3) {
    if (layerBits === 3) return BITRATES_V1_L1[bitrateIdx] ?? 0;
    if (layerBits === 2) return BITRATES_V1_L2[bitrateIdx] ?? 0;
    if (layerBits === 1) return BITRATES_V1_L3[bitrateIdx] ?? 0;
  } else if (versionBits === 2 || versionBits === 0) {
    if (layerBits === 3) return BITRATES_V2_L1[bitrateIdx] ?? 0;
    if (layerBits === 2 || layerBits === 1) return BITRATES_V2_L23[bitrateIdx] ?? 0;
  }
  return 0;
}

function getSamplesPerFrame(versionBits: number, layerBits: number): number {
  if (layerBits === 3) return 384;
  if (layerBits === 2) return 1152;
  if (layerBits === 1) return versionBits === 3 ? 1152 : 576;
  return 0;
}

function parseMp3Duration(buf: Buffer): number | null {
  let offset = 0;

  // Skip ID3v2 tag if present at start of file
  if (buf.length >= 10 && buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    const tagSize =
      ((buf[6] & 0x7f) << 21) |
      ((buf[7] & 0x7f) << 14) |
      ((buf[8] & 0x7f) << 7) |
      (buf[9] & 0x7f);
    const hasFooter = (buf[5] & 0x10) !== 0;
    offset = 10 + tagSize + (hasFooter ? 10 : 0);
  }

  let totalSeconds = 0;
  let frames = 0;

  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff || (buf[offset + 1] & 0xe0) !== 0xe0) {
      offset += 1;
      continue;
    }

    const versionBits = (buf[offset + 1] >> 3) & 0x03;
    const layerBits = (buf[offset + 1] >> 1) & 0x03;
    const bitrateIdx = (buf[offset + 2] >> 4) & 0x0f;
    const sampleRateIdx = (buf[offset + 2] >> 2) & 0x03;
    const padding = (buf[offset + 2] >> 1) & 0x01;

    if (versionBits === 1 || layerBits === 0 || bitrateIdx === 0 || bitrateIdx === 15 || sampleRateIdx === 3) {
      offset += 1;
      continue;
    }

    const bitrateKbps = getBitrateKbps(versionBits, layerBits, bitrateIdx);
    const sampleRate = SAMPLE_RATES[versionBits]?.[sampleRateIdx] ?? 0;
    const samplesPerFrame = getSamplesPerFrame(versionBits, layerBits);

    if (!bitrateKbps || !sampleRate || !samplesPerFrame) {
      offset += 1;
      continue;
    }

    const frameLength =
      layerBits === 3
        ? Math.floor(((12 * bitrateKbps * 1000) / sampleRate + padding) * 4)
        : Math.floor(((samplesPerFrame / 8) * (bitrateKbps * 1000)) / sampleRate + padding);

    if (frameLength < 4 || offset + frameLength > buf.length) {
      break;
    }

    totalSeconds += samplesPerFrame / sampleRate;
    frames += 1;
    offset += frameLength;
  }

  return frames > 0 ? totalSeconds : null;
}

export function getAudioDurationSeconds(audioUrl?: string): number | null {
  const trimmed = (audioUrl ?? '').trim();
  if (!trimmed || !trimmed.startsWith('/')) return null;

  if (durationCache.has(trimmed)) {
    return durationCache.get(trimmed) ?? null;
  }

  const relativePath = trimmed.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, relativePath);
  if (!resolved.startsWith(PUBLIC_DIR + path.sep) || !fs.existsSync(resolved)) {
    durationCache.set(trimmed, null);
    return null;
  }

  try {
    const buf = fs.readFileSync(resolved);
    const duration = parseMp3Duration(buf);
    durationCache.set(trimmed, duration);
    return duration;
  } catch {
    durationCache.set(trimmed, null);
    return null;
  }
}

export function formatAudioDuration(seconds: number | null): string | null {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return null;
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
