import { useOnline } from '../hooks/useOnline'

export default function OfflineBanner() {
  const online = useOnline()
  if (online) return null
  return (
    <div role="status" className="bg-warn-bg px-4 py-2 text-center text-sm font-medium text-warn-fg">
      Anda sedang offline. Data mungkin tidak terbaru.
    </div>
  )
}
