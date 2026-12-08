function LoadingSpinner({ size = 'md', label }) {
  const sizeClass =
    size === 'sm' ? 'h-4 w-4 border-2' : size === 'lg' ? 'h-9 w-9 border-[3px]' : 'h-6 w-6 border-2'

  return (
    <div className="flex items-center justify-center gap-2" role="status" aria-live="polite">
      <div
        className={`${sizeClass} animate-spin rounded-full border-slate-200 border-t-brand-600`}
      />
      {label ? <span className="text-sm text-slate-500">{label}</span> : null}
    </div>
  )
}

export default LoadingSpinner
