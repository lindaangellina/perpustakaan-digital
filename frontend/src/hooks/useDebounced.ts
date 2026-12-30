import { useEffect, useState } from 'react'

// Menunda perubahan nilai (misalnya saat mengetik) supaya API tidak dipanggil di setiap huruf.
export function useDebounced<T>(nilai: T, ms: number): T {
  const [tunda, setTunda] = useState(nilai)
  useEffect(() => {
    const id = setTimeout(() => setTunda(nilai), ms)
    return () => clearTimeout(id)
  }, [nilai, ms])
  return tunda
}
