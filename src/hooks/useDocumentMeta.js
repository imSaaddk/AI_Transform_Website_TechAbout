import { useEffect } from 'react';
import { siteConfig } from '../config/site';

/** Create or update a <meta> tag in <head>. */
function setMetaTag(attribute, key, content) {
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Sets the document title and meta description for the current page (SEO).
 * @param {{ title?: string, description?: string }} meta
 */
export default function useDocumentMeta({ title, description } = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.defaultTitle;
    const metaDescription = description || siteConfig.defaultDescription;

    document.title = fullTitle;
    setMetaTag('name', 'description', metaDescription);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', metaDescription);
  }, [title, description]);
}
