import { useEffect } from 'react';

export const SITE_URL = 'https://noire-bice.vercel.app';
export const SITE_NAME = 'NOIRÉ';
const DEFAULT_IMAGE = '/renders/og-noire.jpg';

type Meta = {
  title: string;
  description: string;
  /** Path for canonical / og:url; defaults to the current path. */
  path?: string;
  image?: string;
  /** Optional JSON-LD object for this route. */
  jsonLd?: object;
};

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/**
 * Per-route document metadata for a client-rendered app. Social crawlers that
 * don't run JS get the per-route HTML written at build time (scripts/prerender-meta.mjs).
 */
export function usePageMeta({ title, description, path, image = DEFAULT_IMAGE, jsonLd }: Meta) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    const full = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;
    const url = SITE_URL + (path ?? location.pathname);
    const img = image.startsWith('http') ? image : SITE_URL + image;
    document.title = full;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:title', full);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', img);
    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement('link');
      canon.rel = 'canonical';
      document.head.appendChild(canon);
    }
    canon.href = url;

    let script: HTMLScriptElement | null = null;
    if (ld) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.route = '1';
      script.textContent = ld;
      document.head.appendChild(script);
    }
    return () => script?.remove();
  }, [title, description, path, image, ld]);
}
