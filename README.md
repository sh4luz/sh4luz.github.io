# Shaluka Gimhan's Blog

Personal tech blog built with Astro 5, Tailwind CSS v4 (build-time), and GitHub Actions. Comments, likes, bookmarks, and newsletter subscriptions use Firebase Auth and Firestore.

## Publishing a Post (via GitHub)

Create a new Markdown file under `src/content/blog/<slug>.md`:

```md
---
title: "Post Title"
description: "Short summary for cards, SEO, and notifications."
date: "2026-12-23T12:00:00.000Z"
coverImage: ""
keywords: "ai, machine learning"
aiDesc: "Optional English summary used for related-post matching."
draft: false
notify: true
---

Write your post in Markdown here.
```

- Upload post images to `public/assets/blog-images/` and reference them as `/assets/blog-images/<filename>`.
- Use `$$...$$` or `$...$` for KaTeX math expressions.
- Use a ```` ```widget ```` fenced block for either a registered widget name (e.g. `nn-layer-visualizer`) or raw HTML/script widget markup.
- Set `draft: true` to hide a post from the build.
- Set `notify: false` to skip push/social/email notifications when pushing a new file.

## Updating Site Profile & Links

Edit [src/config/site.ts](src/config/site.ts) to update the site title, tagline, About page bio, portfolio URL, social links, admin emails, or legal page `lastUpdated` date.

## GitHub Pages & Notifications Setup

1. One-time setting: **Settings -> Pages -> Build and deployment -> Source -> GitHub Actions**.
2. Push to `main`. `.github/workflows/deploy.yml` builds the site, deploys to GitHub Pages, and runs `scripts/notify-new-posts.mjs` for any newly added `src/content/blog/*.md` files.
3. Optional repository secrets (**Settings -> Secrets and variables -> Actions**):
   - **OneSignal push:** `ONESIGNAL_APP_ID`, `ONESIGNAL_REST_API_KEY`
   - **Telegram:** `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
   - **Discord:** `DISCORD_WEBHOOK_URL`
   - **Email newsletter (Resend + Firestore subscribers):** `RESEND_API_KEY`, `NEWSLETTER_FROM`, `FIREBASE_SERVICE_ACCOUNT`

Unconfigured channels are skipped automatically. You can also trigger notifications manually from **Actions -> Deploy Blog & Notify -> Run workflow** with an optional `notify_slug`.

## Local Commands

```bash
npm install
npm run dev      # Start dev server
npm run check    # Run Astro + TypeScript checks
npm run build    # Build static output into dist/
npm run preview  # Preview dist/ locally
```
