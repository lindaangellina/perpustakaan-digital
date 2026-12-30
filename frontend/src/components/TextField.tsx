import { forwardRef, useId, type InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  galat?: string
}

const TextField = forwardRef<HTMLInputElement, Props>(function TextField({ label, galat, id, className = '', ...sisa }, ref) {
  const idOtomatis = useId()
  const idInput = id ?? idOtomatis
  const idGalat = `${idInput}-galat`
  return (
    <div>
      <label htmlFor={idInput} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        ref={ref}
        id={idInput}
        aria-invalid={galat ? true : undefined}
        aria-describedby={galat ? idGalat : undefined}
        className={`min-h-11 w-full rounded-lg border bg-surface px-3 text-fg ${galat ? 'border-danger' : 'border-line'} ${className}`}
        {...sisa}
      />
      {galat && (
        <p id={idGalat} className="mt-1 text-sm text-danger">
          {galat}
        </p>
      )}
    </div>
  )
})

export default TextField
