export const LEGAL_ROUTES = {
  '/terms': 'terms',
  '/privacy': 'privacy',
  '/cookies': 'cookies',
  '/copyright': 'copyright',
  '/ai-disclaimer': 'ai-disclaimer',
  '/acceptable-use': 'acceptable-use',
  '/data-deletion': 'data-deletion',
  '/contact': 'contact',
}

export function getLegalRoute(pathname = window.location.pathname) {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  return LEGAL_ROUTES[normalized] || null
}
