import fs from 'node:fs';
import path from 'node:path';

const BLOG_DIR = path.resolve('src/content/blog');
const VECTORS_PATH = path.resolve('src/data/vectors.json');
const EMBED_URL = 'https://embed-api.sh4lu.workers.dev/embed';
const API_KEY = (process.env.EMBED_API_KEY || '').trim();
const TARGET_DIM = 640;
const FORCE = process.argv.includes('--force');

function unquoteYaml(raw) {
  const value = raw.trim();
  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      return JSON.parse(value);
    } catch {
      return value.slice(1, -1);
    }
  }
  if (value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  return value;
}

function parsePost(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return null;

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const sep = trimmed.indexOf(':');
    if (sep === -1) continue;
    const key = trimmed.slice(0, sep).trim();
    const rawVal = trimmed.slice(sep + 1).trim();
    if (rawVal === 'true') data[key] = true;
    else if (rawVal === 'false') data[key] = false;
    else data[key] = unquoteYaml(rawVal);
  }

  if (data.draft === true) return null;

  const bodyPlain = match[2]
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const slug = path.basename(filePath, '.md');
  const documentText = [
    data.title || '',
    data.description || '',
    data.aiDesc || '',
    data.keywords || '',
    bodyPlain.slice(0, 3500),
  ]
    .filter(Boolean)
    .join('\n\n')
    .trim();

  return { slug, documentText };
}

async function main() {
  if (!API_KEY) {
    console.log('EMBED_API_KEY not set; skipping vector update.');
    return;
  }

  let existing = {};
  if (fs.existsSync(VECTORS_PATH)) {
    try {
      existing = JSON.parse(fs.readFileSync(VECTORS_PATH, 'utf8'));
    } catch {
      existing = {};
    }
  }

  const posts = fs
    .readdirSync(BLOG_DIR)
    .filter((name) => name.endsWith('.md'))
    .map((name) => parsePost(path.join(BLOG_DIR, name)))
    .filter(Boolean);

  const validSlugs = new Set(posts.map((p) => p.slug));
  const nextVectors = {};
  let removedCount = 0;

  for (const [slug, vec] of Object.entries(existing)) {
    if (validSlugs.has(slug) && Array.isArray(vec)) {
      nextVectors[slug] = vec;
    } else {
      removedCount += 1;
    }
  }

  const toEmbed = posts.filter((post) => {
    if (FORCE) return true;
    const vec = nextVectors[post.slug];
    return !Array.isArray(vec) || vec.length !== TARGET_DIM;
  });

  if (toEmbed.length === 0) {
    if (removedCount > 0) {
      fs.writeFileSync(VECTORS_PATH, JSON.stringify(nextVectors));
      console.log(`Pruned ${removedCount} deleted post vector(s) from src/data/vectors.json.`);
    } else {
      console.log(`All ${posts.length} posts already have ${TARGET_DIM}-dim vectors.`);
    }
    return;
  }

  const res = await fetch(EMBED_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({ input: toEmbed.map((p) => p.documentText) }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Embed API failed (${res.status}): ${errText.slice(0, 300)}`);
  }

  const payload = await res.json();
  const embeddings = Array.isArray(payload?.data)
    ? [...payload.data]
        .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
        .map((item) => item?.embedding)
        .filter(Array.isArray)
    : [];

  if (embeddings.length !== toEmbed.length) {
    throw new Error(
      `Unexpected embedding count: expected ${toEmbed.length}, got ${embeddings.length}`
    );
  }

  toEmbed.forEach((post, idx) => {
    nextVectors[post.slug] = embeddings[idx];
  });

  fs.writeFileSync(VECTORS_PATH, JSON.stringify(nextVectors));
  console.log(
    `Updated ${toEmbed.length} new post vector(s) (${embeddings[0]?.length ?? 0}-dim) in src/data/vectors.json.`
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
