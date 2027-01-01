import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  galat?: string
}

const TextField = forwardRef<HTMLInputElement, Props>(function TextField({ label, galat, id, className = '', type, ...sisa }, ref) {
  const idOtomatis = useId()
  const idInput = id ?? idOtomatis
  const idGalat = `${idInput}-galat`
  const [terlihat, setTerlihat] = useState(false)
  const password = type === 'password'
  return (
    <div>
      <label htmlFor={idInput} className="mb-1.5 block text-sm font-semibold text-fg">{label}</label>
      <div className="relative">
        <input
          ref={ref}
          id={idInput}
          type={password && terlihat ? 'text' : type}
          aria-invalid={galat ? true : undefined}
          aria-describedby={galat ? idGalat : undefined}
          className={`min-h-12 w-full rounded-xl border bg-surface px-3.5 text-fg shadow-sm outline-none transition placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/20 ${password ? 'pr-14' : ''} ${galat ? 'border-danger' : 'border-line'} ${className}`}
          {...sisa}
        />
        {password && (
          <button
            type="button"
            onClick={() => setTerlihat((v) => !v)}
            aria-label={terlihat ? 'Sembunyikan password' : 'Tampilkan password'}
            aria-pressed={terlihat}
            className="absolute inset-y-0 right-0 flex min-w-12 items-center justify-center rounded-r-xl text-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-primary"
          >
            {terlihat ? (
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a15 15 0 01-3.1 3.7M6.2 6.2C4.1 7.6 3 12 3 12s3.5 7 9 7a10.8 10.8 0 004.1-.8"/></svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2.5 12s3.4-7 9.5-7 9.5 7 9.5 7-3.4 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/></svg>
            )}
          </button>
        )}
      </div>
      {galat && <p id={idGalat} role="alert" className="mt-1.5 text-sm text-danger">{galat}</p>}
    </div>
  )
})
export default TextField
