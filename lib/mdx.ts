import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const postsDirectory = path.join(process.cwd(), 'content/posts');

export interface BlogPost {
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  date: string;
  updated?: string;
  category: string;
  tags: string[];
  coverImage: string;
  recommended?: boolean;
  content: string;
  published?: boolean;
  listed?: boolean;
  rating?: number;
  price?: string;
  faqs?: Array<{ question: string; answer: string }>;
}

function getMdxPostSlugs(): string[] {
  if (!fs.existsSync(postsDirectory)) return [];
  return fs.readdirSync(postsDirectory);
}

function normalizeDate(value: unknown): string | undefined {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return typeof value === 'string' ? value : undefined;
}

function getMdxPostBySlug(slug: string): BlogPost | undefined {
  const realSlug = slug.replace(/\.mdx$/, '');
  const fullPath = path.join(postsDirectory, `${realSlug}.mdx`);

  if (!fs.existsSync(fullPath)) return undefined;

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  return {
    slug: realSlug,
    title: data.title,
    subtitle: data.subtitle,
    excerpt: data.excerpt,
    date: data.date,
    updated: normalizeDate(data.updated),
    category: data.category,
    tags: Array.from(new Set((data.tags || []).filter(Boolean))),
    coverImage: data.coverImage,
    recommended: data.recommended || false,
    published: data.published !== false,
    listed: data.listed !== false,
    content,
    rating: data.rating,
    price: data.price,
    faqs: data.faqs,
  };
}

export async function getPostSlugs(): Promise<string[]> {
  return getMdxPostSlugs().map((s) => s.replace(/\.mdx$/, '')).filter(Boolean);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  return getMdxPostBySlug(slug);
}

export async function getAllPosts(): Promise<BlogPost[]> {
  return getMdxPostSlugs()
    .map((slug) => getMdxPostBySlug(slug))
    .filter((post): post is BlogPost => post !== undefined && post.published !== false && post.listed !== false)
    .sort((a, b) => (a.date > b.date ? -1 : 1));
}
