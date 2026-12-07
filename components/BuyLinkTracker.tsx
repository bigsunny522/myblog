'use client';

import { useEffect } from 'react';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export default function BuyLinkTracker() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.type === 'auxclick' && event.button !== 1) return;
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest<HTMLAnchorElement>('a[data-buy-link]');
      if (!link || !window.gtag) return;

      window.gtag('event', 'buy_link_click', {
        link_type: link.dataset.buyLink,
        link_domain: new URL(link.href).hostname,
        page_path: window.location.pathname,
        transport_type: 'beacon',
      });
    };

    document.addEventListener('click', handleClick, { capture: true });
    document.addEventListener('auxclick', handleClick, { capture: true });

    return () => {
      document.removeEventListener('click', handleClick, { capture: true });
      document.removeEventListener('auxclick', handleClick, { capture: true });
    };
  }, []);

  return null;
}
