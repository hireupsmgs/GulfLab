/**
 * True for https:// links to a different origin. Site paths, #anchors, tel: and mailto:
 * are never external. (Content validation has already rejected unsafe schemes.)
 */
export function isExternalHref(href: string, siteOrigin: string = window.location.origin): boolean {
  if (!href.startsWith('https://')) return false;
  try {
    return new URL(href).origin !== siteOrigin;
  } catch {
    return false;
  }
}
