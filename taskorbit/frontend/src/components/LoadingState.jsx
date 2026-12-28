export default function LoadingState({ label = "Loading..." }) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
    >
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
        <span className="size-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" aria-hidden="true" />
        {label}
      </div>
    </section>
  );
}
