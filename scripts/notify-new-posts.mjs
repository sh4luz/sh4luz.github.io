import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SITE_URL = 'https://sh4luz.github.io';
const SITE_TITLE = "Shaluka Gimhan's Blog";
const BLOG_DIR = path.resolve('src/content/blog');
const FIREBASE_CONFIG_PATH = path.resolve('public/firebase-applet-config.json');

const DRY_RUN = process.env.DRY_RUN === 'true';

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

function parseFrontmatter(content) {
  const normalized = content.replace(/^\uFEFF/, '');
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};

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
  return data;
}

function resolvePostFiles() {
  const slugFlagIndex = process.argv.indexOf('--slug');
  const cliSlug = slugFlagIndex !== -1 ? process.argv[slugFlagIndex + 1] : '';
  const envSlug = (process.env.NOTIFY_SLUG || '').trim();
  const explicitSlug = cliSlug || envSlug;

  if (explicitSlug) {
    const safeSlug = explicitSlug.replace(/\.md$/, '').trim();
    return [path.join(BLOG_DIR, `${safeSlug}.md`)];
  }

  const rawList = process.env.NEW_POSTS || '[]';
  let parsed = [];
  try {
    parsed = JSON.parse(rawList);
  } catch {
    console.warn('Could not parse NEW_POSTS JSON; skipping.');
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.map((p) => path.resolve(String(p)));
}

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function getGoogleAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = signer
    .sign(serviceAccount.private_key, 'base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });

  if (!res.ok) {
    throw new Error(`OAuth token exchange failed (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  return data.access_token;
}

async function fetchSubscribers(serviceAccountJson) {
  const serviceAccount = JSON.parse(serviceAccountJson);
  const fbConfig = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf8'));
  const dbId = fbConfig.firestoreDatabaseId || '(default)';
  const accessToken = await getGoogleAccessToken(serviceAccount);

  const emails = [];
  let pageToken = '';

  do {
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${fbConfig.projectId}/databases/${encodeURIComponent(dbId)}/documents/subscribers`
    );
    url.searchParams.set('pageSize', '200');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new Error(`Firestore read failed (${res.status}): ${await res.text()}`);
    }
    const data = await res.json();
    for (const doc of data.documents || []) {
      const email = doc.fields?.email?.stringValue?.trim();
      if (email) emails.push(email);
    }
    pageToken = data.nextPageToken || '';
  } while (pageToken);

  return [...new Set(emails)];
}

async function sendOneSignal(post) {
  const appId = process.env.ONESIGNAL_APP_ID;
  const apiKey = process.env.ONESIGNAL_REST_API_KEY;
  if (!appId || !apiKey) {
    console.log('[OneSignal] Skipped (ONESIGNAL_APP_ID or ONESIGNAL_REST_API_KEY not set).');
    return;
  }

  const payload = {
    app_id: appId,
    included_segments: ['Total Subscriptions', 'Subscribed Users'],
    headings: { en: `New Post: ${post.title}` },
    contents: { en: post.description || 'Read the latest post now!' },
    url: post.url,
  };

  if (DRY_RUN) {
    console.log('[OneSignal] DRY_RUN payload:', JSON.stringify(payload, null, 2));
    return;
  }

  const res = await fetch('https://onesignal.com/api/v1/notifications', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`OneSignal error (${res.status}): ${await res.text()}`);
  }
  console.log(`[OneSignal] Sent for ${post.slug}`);
}

async function sendTelegram(post) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.log('[Telegram] Skipped (TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set).');
    return;
  }

  const text = [post.title, post.description, post.url].filter(Boolean).join('\n\n');
  const payload = {
    chat_id: chatId,
    text,
    disable_web_page_preview: false,
  };

  if (DRY_RUN) {
    console.log('[Telegram] DRY_RUN payload:', JSON.stringify(payload, null, 2));
    return;
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Telegram error (${res.status}): ${await res.text()}`);
  }
  console.log(`[Telegram] Sent for ${post.slug}`);
}

async function sendDiscord(post) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    console.log('[Discord] Skipped (DISCORD_WEBHOOK_URL not set).');
    return;
  }

  const payload = {
    embeds: [
      {
        title: post.title,
        description: post.description || 'Read the latest post now!',
        url: post.url,
        color: 0x111827,
        footer: { text: SITE_TITLE },
      },
    ],
  };

  if (DRY_RUN) {
    console.log('[Discord] DRY_RUN payload:', JSON.stringify(payload, null, 2));
    return;
  }

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Discord error (${res.status}): ${await res.text()}`);
  }
  console.log(`[Discord] Sent for ${post.slug}`);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendEmailNewsletter(post, subscribers) {
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.NEWSLETTER_FROM;
  if (!resendKey || !from) {
    console.log('[Email] Skipped (RESEND_API_KEY or NEWSLETTER_FROM not set).');
    return;
  }
  if (!subscribers.length) {
    console.log('[Email] Skipped (no subscribers found).');
    return;
  }

  const html = `
    <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 600px; margin: 0 auto; color: #111827;">
      <p style="font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #6b7280;">${escapeHtml(SITE_TITLE)}</p>
      <h1 style="font-size: 24px; margin: 8px 0 12px;">${escapeHtml(post.title)}</h1>
      <p style="font-size: 16px; line-height: 1.6; color: #374151;">${escapeHtml(post.description || '')}</p>
      <p style="margin-top: 24px;">
        <a href="${escapeHtml(post.url)}" style="display: inline-block; background: #111827; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 9999px; font-weight: 700;">Read Post</a>
      </p>
    </div>
  `.trim();

  if (DRY_RUN) {
    console.log(
      `[Email] DRY_RUN would send "${post.title}" to ${subscribers.length} subscriber(s) from ${from}`
    );
    return;
  }

  const res = await fetch('https://api.resend.com/emails/batch', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(
      subscribers.map((to) => ({
        from,
        to: [to],
        subject: `New Post: ${post.title}`,
        html,
      }))
    ),
  });
  if (!res.ok) {
    throw new Error(`Resend error (${res.status}): ${await res.text()}`);
  }
  console.log(`[Email] Sent for ${post.slug} to ${subscribers.length} subscriber(s)`);
}

async function main() {
  const files = resolvePostFiles();
  if (files.length === 0) {
    console.log('No new posts to notify.');
    return;
  }

  const posts = [];
  for (const file of files) {
    if (!fs.existsSync(file)) {
      console.warn(`File not found, skipping: ${file}`);
      continue;
    }
    const content = fs.readFileSync(file, 'utf8');
    const fm = parseFrontmatter(content);
    if (fm.draft === true) {
      console.log(`Skipping draft post: ${path.basename(file)}`);
      continue;
    }
    if (fm.notify === false) {
      console.log(`Skipping post with notify: false: ${path.basename(file)}`);
      continue;
    }

    const slug = path.basename(file, '.md');
    const title = String(fm.title || slug.replace(/-/g, ' '));
    const description = String(fm.description || '');
    const url = `${SITE_URL}/blogs/${slug}`;
    posts.push({ slug, title, description, url });
  }

  if (posts.length === 0) {
    console.log('No publishable posts to notify.');
    return;
  }

  let subscribers = [];
  const saJson = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (process.env.RESEND_API_KEY && process.env.NEWSLETTER_FROM && saJson) {
    try {
      subscribers = await fetchSubscribers(saJson);
    } catch (err) {
      console.error('[Email] Failed to load subscribers:', err.message);
    }
  }

  const failures = [];
  for (const post of posts) {
    console.log(`Processing notification for: ${post.slug} (${post.title})`);
    if (DRY_RUN) {
      console.log('[Post] DRY_RUN parsed:', JSON.stringify(post, null, 2));
    }

    for (const [name, fn] of [
      ['OneSignal', () => sendOneSignal(post)],
      ['Telegram', () => sendTelegram(post)],
      ['Discord', () => sendDiscord(post)],
      ['Email', () => sendEmailNewsletter(post, subscribers)],
    ]) {
      try {
        await fn();
      } catch (err) {
        console.error(`[${name}] Failed:`, err.message);
        failures.push(`${name}: ${post.slug}`);
      }
    }
  }

  if (failures.length > 0) {
    process.exitCode = 1;
    console.error('Completed with failures:', failures.join(', '));
  }
}

await main();
