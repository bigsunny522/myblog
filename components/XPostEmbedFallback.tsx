'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    twttr?: { widgets?: { load: (element: HTMLElement) => void } };
  }
}

export const XPostEmbedFallback = ({ id }: { id: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const blockquote = container.querySelector('blockquote');
    if (blockquote) {
      blockquote.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    const load = () => window.twttr?.widgets?.load(container);
    if (window.twttr?.widgets) {
      load();
      return;
    }

    let script = document.getElementById('twitter-wjs') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'twitter-wjs';
      script.src = 'https://platform.twitter.com/widgets.js';
      script.async = true;
      script.charset = 'utf-8';
      script.addEventListener('load', load);
      document.head.appendChild(script);
    } else {
      script.addEventListener('load', load);
    }

    return () => script.removeEventListener('load', load);
  }, [id]);

  return (
    <div ref={containerRef}>
      <blockquote className="twitter-tweet text-center text-sm" data-dnt="true" data-lang="ja" data-theme="light">
        <a href={`https://twitter.com/i/status/${id}`} target="_blank" rel="noopener noreferrer">X でこの投稿を見る</a>
      </blockquote>
    </div>
  );
};
