import { AlertCircle, RotateCcw } from "lucide-react";

export default function ErrorState({
  title = "Unable to load this content",
  message = "Please try again.",
  onRetry,
}) {
  return (
    <section
      role="alert"
      className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm"
    >
      <span className="grid size-11 place-items-center rounded-full bg-rose-50 text-rose-600">
        <AlertCircle size={20} aria-hidden="true" />
      </span>
      <h2 className="mt-3 text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-slate-500">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw size={15} aria-hidden="true" />
          Retry
        </button>
      )}
    </section>
  );
}
