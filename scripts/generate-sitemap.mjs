/**
 * Post-build script: generates out/sitemap.xml from MDX posts.
 * Run automatically via `npm run build`.
 *
 * Usage: node scripts/generate-sitemap.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://xyzack271.com').replace(/\/$/, '');
const postsDir = path.join(__dirname, '../content/posts');
const outDir = path.join(__dirname, '../out');

function normalizeDate(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return typeof value === 'string' ? value : undefined;
}

function escapeXml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;',
  })[char]);
}

function getPosts() {
  if (!fs.existsSync(postsDir)) return [];
  return fs.readdirSync(postsDir)
    .filter((f) => f.endsWith('.mdx'))
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(postsDir, file), 'utf8'));
      return {
        slug: file.replace(/\.mdx$/, ''),
        published: data.published,
        listed: data.listed,
        tags: (data.tags || []).filter(Boolean),
        lastmod: normalizeDate(data.updated) ?? normalizeDate(data.date),
      };
    })
    .filter((post) => post.published !== false);
}

const posts = getPosts();
const listedPosts = posts.filter((post) => post.listed !== false);
const latestDate = listedPosts.map((post) => post.lastmod).filter(Boolean).sort().at(-1);
const tagDates = new Map();
for (const post of listedPosts) {
  for (const tag of post.tags) {
    const current = tagDates.get(tag);
    if (!tagDates.has(tag) || (post.lastmod && (!current || post.lastmod > current))) {
      tagDates.set(tag, post.lastmod);
    }
  }
}

const staticPages = [
  { url: '', priority: '1.0', changefreq: 'daily', lastmod: latestDate },
  { url: '/reviews', priority: '0.8', changefreq: 'weekly', lastmod: latestDate },
  { url: '/gear', priority: '0.7', changefreq: 'monthly' },
  { url: '/about', priority: '0.5', changefreq: 'monthly' },
  { url: '/contact', priority: '0.3', changefreq: 'yearly' },
  { url: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
];

function urlEntry(url, lastmod, changefreq, priority) {
  return `  <url>
    <loc>${escapeXml(url)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

const urlEntries = [
  ...staticPages.map((page) => urlEntry(`${baseUrl}${page.url}`, page.lastmod, page.changefreq, page.priority)),
  ...posts.map((post) => urlEntry(`${baseUrl}/blog/${post.slug}`, post.lastmod, 'monthly', '0.7')),
  ...Array.from(tagDates, ([tag, lastmod]) =>
    urlEntry(`${baseUrl}/tags/${encodeURIComponent(tag)}`, lastmod, 'weekly', '0.5')
  ),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries.join('\n')}
</urlset>`;

if (!fs.existsSync(outDir)) {
  console.error('Error: out/ directory not found. Run `next build` first.');
  process.exit(1);
}

fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml, 'utf8');
console.log(`✓ sitemap.xml generated: ${staticPages.length} static + ${posts.length} posts + ${tagDates.size} tags = ${urlEntries.length} URLs`);

// robots.txt を out/ へ動的生成（サイトマップ URL を正しいドメインで書き出す）
const robotsTxt = `User-agent: *
Allow: /
Disallow: /portfolio
Disallow: /dashboard

Sitemap: ${baseUrl}/sitemap.xml
`;
fs.writeFileSync(path.join(outDir, 'robots.txt'), robotsTxt, 'utf8');
console.log(`✓ robots.txt generated: Sitemap → ${baseUrl}/sitemap.xml`);
