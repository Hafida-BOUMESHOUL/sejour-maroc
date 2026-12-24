import { useSyncExternalStore } from 'react'

const getCount = () => (window.innerWidth <= 576 ? 1 : window.innerWidth <= 992 ? 2 : 3)

function subscribe(callback) {
  window.addEventListener('resize', callback)
  return () => window.removeEventListener('resize', callback)
}

// The server (prerender) and the first hydration pass use 3 cards, then the
// real viewport size takes over, so the markup always matches during hydration.
export function useCardsPerView() {
  return useSyncExternalStore(subscribe, getCount, () => 3)
}
