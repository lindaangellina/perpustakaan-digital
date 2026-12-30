import { useSyncExternalStore } from 'react'

function berlangganan(panggil: () => void): () => void {
  window.addEventListener('online', panggil)
  window.addEventListener('offline', panggil)
  return () => {
    window.removeEventListener('online', panggil)
    window.removeEventListener('offline', panggil)
  }
}

export function useOnline(): boolean {
  return useSyncExternalStore(berlangganan, () => navigator.onLine, () => true)
}
