// localStorage bisa gagal (mode privat, penyimpanan penuh), jadi semua dibungkus try/catch.
export function bacaItem(kunci: string): string | null {
  try {
    return localStorage.getItem(kunci)
  } catch {
    return null
  }
}

export function tulisItem(kunci: string, nilai: string): void {
  try {
    localStorage.setItem(kunci, nilai)
  } catch {
    // diabaikan: aplikasi tetap jalan tanpa penyimpanan
  }
}

export function hapusItem(kunci: string): void {
  try {
    localStorage.removeItem(kunci)
  } catch {
    // diabaikan
  }
}
