const ZONA = 'Asia/Jakarta'

export function formatTanggal(iso: string): string {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: ZONA,
  })
}

export function formatTanggalJam(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: ZONA,
  })
}

// Tanggal hari ini di WIB dalam bentuk YYYY-MM-DD
export function hariIniWib(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(new Date())
}

// Terlambat bila hari ini sudah melewati jatuh tempo (tepat di jatuh tempo belum terlambat).
export function sudahLewat(jatuhTempo: string): boolean {
  return hariIniWib() > jatuhTempo
}
