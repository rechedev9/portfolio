type SiteAction = { readonly href: string } | { readonly name: string };

// Tells public/analytics.js about something it cannot see as a click on a link. Without analytics nobody listens.
export function reportAction(detail: SiteAction): void {
  document.dispatchEvent(new CustomEvent('site:action', { detail }));
}
