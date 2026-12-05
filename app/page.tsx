import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getBaseUrl } from '@/lib/utils';
import { LOGO_PATH, SAME_AS, SITE_NAME } from '@/lib/site';

const siteImage = `${getBaseUrl()}/images/main/skyblue.png`;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    title: 'ざっくらぼ',
    description: 'デスクも、持ち歩きも、使い心地で選ぶ。ガジェットの実体験と、AI・プログラミングで日常を快適にする工夫を紹介します。',
    url: '/',
    siteName: 'ざっくらぼ',
    type: 'website',
    images: [{ url: siteImage, width: 1200, height: 630, alt: 'ざっくらぼ' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ざっくらぼ',
    description: 'デスクも、持ち歩きも、使い心地で選ぶ。ガジェットの実体験と、AI・プログラミングで日常を快適にする工夫を紹介します。',
    images: [siteImage],
  },
};
import { HomePostTabs } from '@/components/HomePostTabs';
import { getAllPosts } from '@/lib/mdx';
import { getAllGearItems } from '@/lib/gear-data';
import { GearSection } from '@/components/GearSection';
import { Hero } from '@/components/Hero';
import { SectionDivider } from '@/components/ui/SectionDivider';

import { OpeningAnimation } from '@/components/OpeningAnimation';

export default async function Home() {
  const posts = await getAllPosts();
  const gearItems = getAllGearItems();
  const latestPosts = posts.slice(0, 3);
  const recommendedPosts = posts.filter(post => post.recommended).slice(0, 3);
  const baseUrl = getBaseUrl();
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: baseUrl,
    inLanguage: 'ja-JP',
    publisher: { '@id': `${baseUrl}/#organization` },
  };
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: SITE_NAME,
    url: baseUrl,
    logo: `${baseUrl}${LOGO_PATH}`,
    sameAs: SAME_AS,
  };

  return (
    <div className="flex flex-col min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
      <OpeningAnimation />
      <div className="relative z-10">
        <Hero />
      </div>

      {/* Article List Section: Use Brand Color (Blue) nuance for distinct background */}
      <section className="w-full bg-blue-50 dark:bg-[#0B1120] py-16 lg:py-24 border-y border-primary/10 relative">
        
        <div className="container pb-16 mx-auto px-6 relative z-10">
          <HomePostTabs latestPosts={latestPosts} recommendedPosts={recommendedPosts} />
          
          <div className="mt-8 flex justify-center md:hidden">
            <Link href="/reviews" className="px-lk-lg py-lk-xs bg-primary text-primary-foreground rounded-full font-bold shadow-lg hover:bg-primary/90 transition-all flex items-center gap-2">
              すべて見る <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Gear Section */}
      <div className="relative bg-background">
         <SectionDivider type="wave" position="top" fill="fill-background" height="h-20 md:h-32" />
         <GearSection items={gearItems} />
      </div>

    </div>
  );
}


