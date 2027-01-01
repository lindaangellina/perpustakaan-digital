import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { apiFetch, ambilToken } from '../lib/api'
import { hariIniWib } from '../lib/format'

type Row = Record<string, unknown>
type Envelope = { data?: Row[]; total?: number; [key: string]: unknown }
const cls = 'rounded-xl border border-line bg-surface p-4 shadow-sm'
const field = 'min-h-10 w-full rounded-lg border border-line bg-page px-3 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20'
const btn = 'inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50'
const secondary = 'inline-flex min-h-9 items-center justify-center rounded-lg border border-line px-3 text-sm font-semibold hover:bg-page disabled:opacity-50'
const str = (v: unknown) => v == null || v === '' ? '-' : String(v)
const nested = (v: unknown, key: string) => v && typeof v === 'object' ? (v as Row)[key] : undefined
const money = (v: unknown) => `Rp${Number(v ?? 0).toLocaleString('id-ID')}`

function useLoad<T = Envelope>(path: string, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const refresh = useCallback(() => setReload(x => x + 1), [])
  useEffect(() => {
    let live = true
    if (!path) { setData(null); setLoading(false); setError(''); return () => { live = false } }
    setLoading(true); setError('')
    apiFetch<T>(path).then(x => { if (live) setData(x) }).catch(e => { if (live) setError(e instanceof Error ? e.message : 'Gagal memuat data') }).finally(() => { if (live) setLoading(false) })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, reload, ...deps])
  return { data, loading, error, refresh }
}
function useAction() {
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState('')
  const run = async (fn: () => Promise<unknown>, success: string, refresh?: () => void) => {
    setBusy(true); setMessage('')
    try { await fn(); setMessage(success); refresh?.() } catch (e) { setMessage(e instanceof Error ? e.message : 'Aksi gagal') } finally { setBusy(false) }
  }
  return { busy, message, run }
}
function Page({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <section className="space-y-5"><header><p className="text-xs font-bold uppercase tracking-widest text-primary">BukuMu · Ruang kerja</p><h1 className="mt-1 text-2xl font-extrabold">{title}</h1><p className="mt-1 text-sm text-muted">{subtitle}</p></header>{children}</section>
}
function Notice({ text }: { text: string }) { return text ? <p role="status" className="rounded-lg border border-line bg-page p-3 text-sm">{text}</p> : null }
function Table({ rows, columns, empty = 'Belum ada data.' }: { rows: Row[]; columns: [string, (r: Row) => React.ReactNode][]; empty?: string }) {
  if (!rows.length) return <div className={`${cls} text-sm text-muted`}>{empty}</div>
  return <div className="overflow-x-auto rounded-xl border border-line bg-surface"><table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-page text-xs uppercase tracking-wide text-muted"><tr>{columns.map(([h]) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody>{rows.map((r,i) => <tr key={str(r.id ?? i)} className="border-t border-line">{columns.map(([h, fn]) => <td key={h} className="px-4 py-3 align-top">{fn(r)}</td>)}</tr>)}</tbody></table></div>
}
function unwrap(x: unknown): Row[] { if (Array.isArray(x)) return x as Row[]; if (x && typeof x === 'object' && Array.isArray((x as Envelope).data)) return (x as Envelope).data!; return [] }

export function DashboardAdmin() {
  const { data, loading, error, refresh } = useLoad<Row>('/admin/ringkasan')
  const r = data ?? {}
  const stats = Object.entries(r).filter(([,v]) => typeof v === 'number').slice(0,8)
  return <Page title="Dashboard Admin" subtitle="Ringkasan aktivitas perpustakaan terkini."><div className="flex justify-end"><button className={secondary} onClick={refresh}>Muat ulang</button></div>{loading ? <div className={cls}>Memuat ringkasan…</div> : error ? <div className={cls}><p>{error}</p><button className={`${secondary} mt-3`} onClick={refresh}>Coba lagi</button></div> : stats.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([k,v]) => <article className={cls} key={k}><p className="text-sm text-muted">{k.replaceAll('_',' ')}</p><p className="mt-2 text-3xl font-extrabold">{String(v)}</p></article>)}</div> : <div className={cls}><p className="font-semibold">Ringkasan berhasil dimuat</p><pre className="mt-3 overflow-auto text-xs">{JSON.stringify(r,null,2)}</pre></div>}<div className="grid gap-3 sm:grid-cols-2"><Link className={cls} to="/admin/peminjaman"><b>Kelola reservasi</b><p className="mt-1 text-sm text-muted">Periksa antrean dan serahkan buku.</p></Link><Link className={cls} to="/admin/pengembalian"><b>Proses pengembalian</b><p className="mt-1 text-sm text-muted">Catat pengembalian dan denda otomatis.</p></Link></div></Page>
}

export function BukuAdmin() {
  const { data, loading, error, refresh } = useLoad<Envelope>('/buku?halaman=1&ukuran=50')
  const { data: cats } = useLoad<Envelope>('/admin/kategori')
  const [judul,setJudul]=useState(''); const [isbn,setIsbn]=useState(''); const [kategori,setKategori]=useState(''); const [sinopsis,setSinopsis]=useState('')
  const action=useAction(); const rows=unwrap(data)
  const submit=async(e:FormEvent)=>{e.preventDefault();await action.run(()=>apiFetch('/admin/buku',{method:'POST',body:{judul,isbn:isbn||null,sinopsis:sinopsis||null,kategori_id:Number(kategori)}}),'Buku berhasil ditambahkan.',refresh);setJudul('');setIsbn('');setSinopsis('')}
  const hapus=(id:unknown)=>{if(confirm('Hapus buku ini?')) void action.run(()=>apiFetch(`/admin/buku/${id}`,{method:'DELETE'}),'Buku dihapus.',refresh)}
  return <Page title="Kelola Buku" subtitle="Tambah dan kelola katalog buku perpustakaan."><form onSubmit={submit} className={`${cls} grid gap-3 md:grid-cols-2`}><h2 className="font-bold md:col-span-2">Tambah buku</h2><input className={field} placeholder="Judul buku" value={judul} onChange={e=>setJudul(e.target.value)} required/><input className={field} placeholder="ISBN (opsional)" value={isbn} onChange={e=>setIsbn(e.target.value)}/><select className={field} value={kategori} onChange={e=>setKategori(e.target.value)} required><option value="">Pilih kategori</option>{unwrap(cats).map(c=><option key={str(c.id)} value={str(c.id)}>{str(c.nama)}</option>)}</select><textarea className={field} placeholder="Sinopsis (opsional)" value={sinopsis} onChange={e=>setSinopsis(e.target.value)}/><button className={btn} disabled={action.busy||!kategori}>Simpan buku</button><Notice text={action.message}/></form><div className="flex items-center justify-between"><h2 className="font-bold">Daftar buku</h2><div className="flex gap-2"><Link className={btn} to="/admin/buku/baru">Tambah buku</Link><button className={secondary} onClick={refresh}>Muat ulang</button></div></div>{loading?<div className={cls}>Memuat buku…</div>:error?<div className={cls}>{error}</div>:<Table rows={rows} columns={[["Judul",r=><><b>{str(r.judul)}</b><p className="text-xs text-muted">ISBN: {str(r.isbn)}</p></>],["Kategori",r=>str(nested(r.kategori,'nama')??r.kategori)],["Stok",r=>`${str(r.tersedia)} / ${str(r.total_eksemplar)}`],["Aksi",r=><div className="flex gap-2"><Link className={secondary} to={`/admin/buku/${str(r.id)}`}>Detail</Link><button className={secondary} onClick={()=>hapus(r.id)}>Hapus</button></div>]]}/>}</Page>
}

export function FormBukuAdmin() {
 const {id}=useParams(); const edit=Boolean(id); const {data:book,loading,error}=useLoad<Row>(id ? `/buku/${id}` : ''); const {data:cats}=useLoad<Envelope>('/admin/kategori'); const {data:raks}=useLoad<Envelope>('/admin/rak'); const {data:copies,refresh:refreshCopies}=useLoad<Envelope>(id ? `/admin/buku/${id}/eksemplar` : ''); const {data:penulis}=useLoad<Envelope>('/admin/penulis'); const {data:penerbit}=useLoad<Envelope>('/admin/penerbit');
 const [judul,setJudul]=useState('');const [isbn,setIsbn]=useState('');const [kategori,setKategori]=useState('');const [sinopsis,setSinopsis]=useState('');const [penerbitId,setPenerbitId]=useState('');const [penulisIds,setPenulisIds]=useState<string[]>([]);const [kode,setKode]=useState('');const [rak,setRak]=useState('');const action=useAction();const nav=useNavigate()
 useEffect(()=>{if(book){setJudul(str(book.judul)==='-'?'':str(book.judul));setIsbn(str(book.isbn)==='-'?'':str(book.isbn));setKategori(str(book.kategori_id??nested(book.kategori,'id')));setSinopsis(str(book.sinopsis)==='-'?'':str(book.sinopsis));setPenerbitId(str(nested(book.penerbit,'id'))==='-'?'':str(nested(book.penerbit,'id')));setPenulisIds(Array.isArray(book.penulis)?book.penulis.map(x=>String(nested(x,'id')??'' )).filter(Boolean):[])}},[book])
 const save=async(e:FormEvent)=>{e.preventDefault();await action.run(()=>apiFetch(edit?`/admin/buku/${id}`:'/admin/buku',{method:edit?'PATCH':'POST',body:{judul,isbn:isbn||null,sinopsis:sinopsis||null,kategori_id:Number(kategori),penerbit_id:penerbitId?Number(penerbitId):null,penulis_ids:penulisIds.map(Number)}}),'Data buku tersimpan.',()=>nav('/admin/buku'))}
 const addCopy=()=>void action.run(()=>apiFetch(`/admin/buku/${id}/eksemplar`,{method:'POST',body:{kode,rak_id:rak?Number(rak):null}}),'Eksemplar ditambahkan.',refreshCopies);
 return <Page title={edit?'Ubah Buku dan Eksemplar':'Tambah Buku'} subtitle="Lengkapi informasi buku dan salinan fisiknya.">{error&&<Notice text={error}/ >}{loading&&edit?<div className={cls}>Memuat data buku…</div>:<form onSubmit={save} className={`${cls} grid gap-3 md:grid-cols-2`}><label className="text-sm">Judul<input className={`${field} mt-1`} value={judul} onChange={e=>setJudul(e.target.value)} required/></label><label className="text-sm">ISBN<input className={`${field} mt-1`} value={isbn} onChange={e=>setIsbn(e.target.value)}/></label><label className="text-sm">Kategori<select className={`${field} mt-1`} value={kategori} onChange={e=>setKategori(e.target.value)} required><option value="">Pilih kategori</option>{unwrap(cats).map(c=><option key={str(c.id)} value={str(c.id)}>{str(c.nama)}</option>)}</select></label><label className="text-sm">Penerbit<select className={`${field} mt-1`} value={penerbitId} onChange={e=>setPenerbitId(e.target.value)}><option value="">Tanpa penerbit</option>{unwrap(penerbit).map(c=><option key={str(c.id)} value={str(c.id)}>{str(c.nama)}</option>)}</select></label><label className="text-sm md:col-span-2">Penulis (boleh pilih lebih dari satu)<select multiple className={`${field} mt-1 min-h-28`} value={penulisIds} onChange={e=>setPenulisIds(Array.from(e.currentTarget.selectedOptions).map(o=>o.value))}>{unwrap(penulis).map(c=><option key={str(c.id)} value={str(c.id)}>{str(c.nama)}</option>)}</select></label><label className="text-sm md:col-span-2">Sinopsis<textarea className={`${field} mt-1`} value={sinopsis} onChange={e=>setSinopsis(e.target.value)}/></label><button className={btn} disabled={action.busy||!kategori}>Simpan</button><Notice text={action.message}/></form>}{edit&&<div className={cls}><h2 className="font-bold">Tambah eksemplar</h2><div className="mt-3 grid gap-3 sm:grid-cols-2"><input className={field} placeholder="Kode eksemplar" value={kode} onChange={e=>setKode(e.target.value)}/><select className={field} value={rak} onChange={e=>setRak(e.target.value)}><option value="">Tanpa rak</option>{unwrap(raks).map(x=><option key={str(x.id)} value={str(x.id)}>{str(x.kode)}</option>)}</select><button className={btn} disabled={!kode||action.busy} onClick={addCopy}>Tambah eksemplar</button></div><Notice text={action.message}/><h3 className="mt-5 font-bold">Daftar eksemplar</h3><Table rows={unwrap(copies)} columns={[["Kode",r=>str(r.kode)],["Status",r=>str(r.status)],["Rak",r=>str(r.rak_id)],["Aksi",r=><button className={secondary} disabled={!['TERSEDIA','RUSAK'].includes(String(r.status))||action.busy} onClick={()=>void action.run(()=>apiFetch(`/admin/eksemplar/${r.id}`,{method:'PATCH',body:{status:r.status==='RUSAK'?'TERSEDIA':'RUSAK'}}),'Status eksemplar diperbarui.',refreshCopies)}>{r.status==='RUSAK'?'Set tersedia':'Tandai rusak'}</button>]]}/></div>}</Page>
}

export function MasterAdmin(){const [kind,setKind]=useState('kategori');const [value,setValue]=useState('');const path=`/admin/${kind}`;const {data,loading,error,refresh}=useLoad<Envelope>(path);const action=useAction();const col=kind==='rak'?'kode':'nama';const add=async(e:FormEvent)=>{e.preventDefault();await action.run(()=>apiFetch(path,{method:'POST',body:{[col]:value}}),'Data master ditambahkan.',refresh);setValue('')};return <Page title="Data Master" subtitle="Kelola kategori, penulis, penerbit, dan rak buku."><div className="flex flex-wrap gap-2">{['kategori','penulis','penerbit','rak'].map(k=><button key={k} className={kind===k?btn:secondary} onClick={()=>setKind(k)}>{k[0].toUpperCase()+k.slice(1)}</button>)}</div><form className={`${cls} flex flex-wrap gap-2`} onSubmit={add}><input className={`${field} min-w-48 flex-1`} placeholder={col==='kode'?'Kode rak':'Nama '+kind} value={value} onChange={e=>setValue(e.target.value)} required/><button className={btn} disabled={action.busy}>Tambah</button></form><Notice text={action.message}/>{loading?<div className={cls}>Memuat…</div>:error?<div className={cls}>{error}</div>:<Table rows={unwrap(data)} columns={[[col==='kode'?'Kode':'Nama',r=>str(r[col])],["ID",r=>str(r.id)],["Aksi",r=><div className="flex gap-2"><button className={secondary} onClick={()=>{const v=prompt('Ubah nilai',str(r[col]));if(v)void action.run(()=>apiFetch(`${path}/${r.id}`,{method:'PATCH',body:{[col]:v}}),'Data diperbarui.',refresh)}}>Ubah</button><button className={secondary} onClick={()=>{if(confirm(`Hapus ${kind} ini?`))void action.run(()=>apiFetch(`${path}/${r.id}`,{method:'DELETE'}),'Data dihapus.',refresh)}}>Hapus</button></div>]]}/>}</Page>}

export function PengembalianAdmin(){const {data,loading,error,refresh}=useLoad<Envelope>('/admin/peminjaman?halaman=1&ukuran=50&status=DIPINJAM');const action=useAction();const rows=unwrap(data);return <Page title="Pengembalian" subtitle="Daftar buku yang masih dipinjam. Proses pengembalian akan menghitung denda secara otomatis."><button className={secondary} onClick={refresh}>Muat ulang</button><Notice text={action.message}/>{loading?<div className={cls}>Memuat peminjaman…</div>:error?<div className={cls}>{error}</div>:<Table rows={rows} columns={[["Siswa",r=>str(nested(r.siswa,'nama')??r.nama)],["Buku",r=>str(nested(r.buku,'judul')??r.judul)],["Dipinjam",r=>str(r.tgl_pinjam)],["Jatuh tempo",r=>str(r.jatuh_tempo)],["Aksi",r=><button className={btn} disabled={action.busy} onClick={()=>{if(confirm('Proses pengembalian buku ini?'))void action.run(()=>apiFetch(`/admin/peminjaman/${r.id}/kembali`,{method:'PATCH'}),'Pengembalian berhasil diproses.',refresh)}}>Kembalikan</button>]]}/>}</Page>}

export function DendaAdmin(){const {data,loading,error,refresh}=useLoad<Envelope>('/admin/denda?halaman=1&ukuran=50');const action=useAction();return <Page title="Kelola Denda" subtitle="Periksa denda keterlambatan dan perbarui status pembayarannya."><button className={secondary} onClick={refresh}>Muat ulang</button><Notice text={action.message}/>{loading?<div className={cls}>Memuat denda…</div>:error?<div className={cls}>{error}</div>:<Table rows={unwrap(data)} columns={[["Siswa",r=>str(nested(r.siswa,'nama')??r.nama_siswa)],["Buku",r=>str(nested(r.buku,'judul')??r.judul)],["Hari terlambat",r=>str(r.hari_terlambat)],["Nominal",r=>money(r.nominal)],["Status",r=>str(r.status)],["Aksi",r=><div className="flex gap-1"><button className={secondary} onClick={()=>void action.run(()=>apiFetch(`/admin/denda/${r.id}`,{method:'PATCH',body:{status:'LUNAS'}}),'Denda ditandai lunas.',refresh)}>Lunas</button><button className={secondary} onClick={()=>{const alasan=prompt('Alasan pembebasan denda');if(alasan)void action.run(()=>apiFetch(`/admin/denda/${r.id}`,{method:'PATCH',body:{status:'DIBEBASKAN',alasan}}),'Denda dibebaskan.',refresh)}}>Bebaskan</button></div>]]}/>}</Page>}

export function PenggunaAdmin(){const {data,loading,error,refresh}=useLoad<Envelope>('/admin/pengguna?halaman=1&ukuran=50');const action=useAction();const [nomor,setNomor]=useState('');const [nama,setNama]=useState('');const [kelas,setKelas]=useState('');const [role,setRole]=useState('SISWA');const [password,setPassword]=useState('');const submit=async(e:FormEvent)=>{e.preventDefault();await action.run(()=>apiFetch('/admin/pengguna',{method:'POST',body:{nomor_induk:nomor,nama,kelas:kelas||null,role,password_awal:password}}),'Pengguna ditambahkan.',refresh);setNomor('');setNama('');setKelas('');setPassword('')};return <Page title="Kelola Pengguna" subtitle="Tambah akun siswa atau admin, serta aktifkan/nonaktifkan akun."><form className={`${cls} grid gap-2 sm:grid-cols-2`} onSubmit={submit}><h2 className="font-bold sm:col-span-2">Tambah pengguna</h2><input className={field} placeholder="Nomor induk" value={nomor} onChange={e=>setNomor(e.target.value)} required/><input className={field} placeholder="Nama lengkap" value={nama} onChange={e=>setNama(e.target.value)} required/><input className={field} placeholder="Kelas (opsional)" value={kelas} onChange={e=>setKelas(e.target.value)}/><select className={field} value={role} onChange={e=>setRole(e.target.value)}><option value="SISWA">Siswa</option><option value="ADMIN">Admin</option></select><input className={field} type="password" minLength={8} placeholder="Password awal (min. 8 karakter)" value={password} onChange={e=>setPassword(e.target.value)} required/><button className={btn} disabled={action.busy}>Tambah akun</button></form><Notice text={action.message}/>{loading?<div className={cls}>Memuat pengguna…</div>:error?<div className={cls}>{error}</div>:<Table rows={unwrap(data)} columns={[["Nama",r=><><b>{str(r.nama)}</b><p className="text-xs text-muted">{str(r.nomor_induk)}</p></>],["Kelas",r=>str(r.kelas)],["Peran",r=>str(r.role)],["Status",r=>Boolean(r.aktif)?'Aktif':'Nonaktif'],["Aksi",r=><button className={secondary} onClick={()=>void action.run(()=>apiFetch(`/admin/pengguna/${r.id}`,{method:'PATCH',body:{aktif:!r.aktif}}),'Status akun diperbarui.',refresh)}>{r.aktif?'Nonaktifkan':'Aktifkan'}</button>]]}/>}</Page>}

export function UlasanAdmin(){const {data,loading,error,refresh}=useLoad<Envelope>('/admin/ulasan');const action=useAction();return <Page title="Moderasi Ulasan" subtitle="Tinjau ulasan siswa dan sembunyikan konten yang melanggar aturan."><button className={secondary} onClick={refresh}>Muat ulang</button><Notice text={action.message}/>{loading?<div className={cls}>Memuat ulasan…</div>:error?<div className={cls}>{error}</div>:<Table rows={unwrap(data)} columns={[["Siswa",r=>str(r.nama_siswa)],["Buku",r=>str(r.judul)],["Rating",r=>`${str(r.rating)} / 5`],["Komentar",r=>str(r.komentar)],["Status",r=>r.disembunyikan?'Disembunyikan':'Tampil'],["Aksi",r=>!r.disembunyikan&&<button className={secondary} onClick={()=>{const alasan=prompt('Alasan menyembunyikan ulasan');if(alasan)void action.run(()=>apiFetch(`/admin/ulasan/${r.id}/sembunyikan`,{method:'PATCH',body:{alasan}}),'Ulasan disembunyikan.',refresh)}}>Sembunyikan</button>]]}/>}</Page>}

export function LaporanAdmin(){const [dari,setDari]=useState(hariIniWib().slice(0,8)+'01');const [sampai,setSampai]=useState(hariIniWib());const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const unduh=async(jenis:'peminjaman'|'denda')=>{setBusy(true);setMessage('');try{const token=ambilToken();const base=String(import.meta.env.VITE_API_URL??'').replace(/\/$/,'');const url=`${base}/admin/laporan/${jenis}?dari=${dari}&sampai=${sampai}`;const res=await fetch(url,{headers:token?{Authorization:`Bearer ${token}`}:{}});if(!res.ok)throw new Error('Laporan gagal dibuat. Periksa tanggal dan koneksi.');const blob=await res.blob();const a=document.createElement('a');const href=URL.createObjectURL(blob);a.href=href;a.download=`laporan-${jenis}-${dari}-${sampai}.pdf`;a.click();URL.revokeObjectURL(href);setMessage('Laporan berhasil diunduh.')}catch(e){setMessage(e instanceof Error?e.message:'Gagal mengunduh laporan')}finally{setBusy(false)}};return <Page title="Laporan" subtitle="Unduh laporan peminjaman dan denda dalam format PDF."><div className={`${cls} grid gap-3 sm:grid-cols-2`}><label className="text-sm">Dari<input className={`${field} mt-1`} type="date" value={dari} onChange={e=>setDari(e.target.value)}/></label><label className="text-sm">Sampai<input className={`${field} mt-1`} type="date" value={sampai} onChange={e=>setSampai(e.target.value)}/></label><button className={btn} disabled={busy||dari>sampai} onClick={()=>void unduh('peminjaman')}>Unduh laporan peminjaman PDF</button><button className={btn} disabled={busy||dari>sampai} onClick={()=>void unduh('denda')}>Unduh laporan denda PDF</button><Notice text={message}/></div></Page>}

export function DendaSiswa(){const {data,loading,error,refresh}=useLoad<Envelope>('/denda/saya?halaman=1&ukuran=50');return <Page title="Denda Saya" subtitle="Rincian denda yang tercatat pada peminjaman Anda."><button className={secondary} onClick={refresh}>Muat ulang</button>{loading?<div className={cls}>Memuat denda…</div>:error?<div className={cls}>{error}</div>:<Table rows={unwrap(data)} columns={[["Buku",r=>str(nested(r.buku,'judul')??r.judul)],["Terlambat",r=>`${str(r.hari_terlambat)} hari`],["Nominal",r=>money(r.nominal)],["Status",r=>str(r.status)],["Tanggal",r=>str(r.dibuat_pada)]]}/>}</Page>}

export function NotifikasiSiswa(){
  const {data,loading,error,refresh}=useLoad<Envelope>('/notifikasi/saya')
  const action=useAction()
  const [pushReady,setPushReady]=useState(false)
  const [pushBusy,setPushBusy]=useState(false)
  const [pushMessage,setPushMessage]=useState('')
  useEffect(()=>{
    let aktif=true
    if(!('serviceWorker' in navigator)||!('PushManager' in window)){setPushMessage('Browser ini belum mendukung notifikasi push.');return}
    navigator.serviceWorker.getRegistration('/notifications/').then(async registration=>{
      if(!aktif)return
      const subscription=await registration?.pushManager.getSubscription()
      if(subscription){
        await apiFetch('/push/langganan',{method:'POST',body:subscription.toJSON()})
      }
      if(aktif)setPushReady(Boolean(subscription))
    }).catch(()=>{if(aktif)setPushMessage('Status notifikasi belum dapat diperiksa atau backend push belum siap.')})
    return()=>{aktif=false}
  },[])
  const togglePush=async()=>{
    setPushBusy(true);setPushMessage('')
    try{
      if(!('serviceWorker' in navigator)||!('PushManager' in window))throw new Error('Browser ini belum mendukung notifikasi push.')
      const registration=await navigator.serviceWorker.register('/notifications/sw.js',{scope:'/notifications/'})
      const current=await registration.pushManager.getSubscription()
      if(current){
        await apiFetch('/push/langganan',{method:'DELETE',body:{endpoint:current.endpoint}})
        await current.unsubscribe()
        setPushReady(false);setPushMessage('Notifikasi push dinonaktifkan.')
      }else{
        const permission=await Notification.requestPermission()
        if(permission!=='granted')throw new Error('Izin notifikasi belum diberikan. Aktifkan izin dari pengaturan browser.')
        const key=await apiFetch<{kunci_publik:string}>('/push/kunci-publik')
        const raw=key.kunci_publik.replace(/-/g,'+').replace(/_/g,'/')
        const padded=raw+'='.repeat((4-raw.length%4)%4)
        const binary=atob(padded)
        const applicationServerKey=Uint8Array.from(binary,c=>c.charCodeAt(0))
        const subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:applicationServerKey as BufferSource})
        try{
          await apiFetch('/push/langganan',{method:'POST',body:subscription.toJSON()})
        }catch(error){
          await subscription.unsubscribe()
          throw error
        }
        setPushReady(true);setPushMessage('Notifikasi push berhasil diaktifkan.')
      }
    }catch(e){setPushMessage(e instanceof Error?e.message:'Pengaturan notifikasi gagal.')}
    finally{setPushBusy(false)}
  }
  return <Page title="Notifikasi" subtitle="Pemberitahuan reservasi dan perubahan status dari perpustakaan.">
    <div className={cls}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-bold">Notifikasi di perangkat</h2><p className="mt-1 text-sm text-muted">Aktifkan agar pemberitahuan dapat muncul meskipun aplikasi tidak sedang dibuka.</p></div>
        <button className={pushReady?secondary:btn} disabled={pushBusy} onClick={()=>void togglePush()}>{pushBusy?'Memproses…':pushReady?'Nonaktifkan push':'Aktifkan push'}</button>
      </div>
      {pushMessage&&<p role="status" className="mt-3 text-sm text-muted">{pushMessage}</p>}
    </div>
    <div className="flex items-center justify-between gap-2"><h2 className="font-bold">Riwayat notifikasi</h2><button className={secondary} onClick={refresh}>Muat ulang</button></div>
    <Notice text={action.message}/>
    {loading?<div className={cls}>Memuat notifikasi…</div>:error?<div className={cls}>{error}</div>:<Table rows={unwrap(data)} columns={[
      ["Pesan",r=><><b>{str(r.jenis??'Pemberitahuan').replaceAll('_',' ')}</b><p className="mt-1 text-muted">{str(r.pesan)}</p></>],
      ["Waktu",r=>str(r.dibuat_pada)],
      ["Status",r=>r.sudah_dibaca?'Dibaca':'Belum dibaca'],
      ["Aksi",r=>!r.sudah_dibaca&&<button className={secondary} onClick={()=>void action.run(()=>apiFetch(`/notifikasi/${r.id}/dibaca`,{method:'PATCH'}),'Notifikasi ditandai dibaca.',refresh)}>Tandai dibaca</button>]
    ]}/>}
  </Page>
}
