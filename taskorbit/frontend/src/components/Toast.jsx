import { useEffect } from "react";
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from "lucide-react";

const variants = {
  success: { className: "bg-emerald-600 border-emerald-700", Icon: CheckCircle2 },
  error: { className: "bg-rose-600 border-rose-700", Icon: XCircle },
  info: { className: "bg-slate-800 border-slate-900", Icon: Info },
  warning: { className: "bg-amber-600 border-amber-700", Icon: TriangleAlert },
};

export default function Toast({ message, variant = "info", onDismiss }) {
  useEffect(() => {
    const timeout = window.setTimeout(onDismiss, 3200);
    return () => window.clearTimeout(timeout);
  }, [onDismiss]);

  const { className, Icon } = variants[variant] ?? variants.info;
  return (
    <div
      role="status"
      className={`animate-in fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2 rounded-xl border px-4 py-3 text-sm font-medium text-white shadow-lg ${className}`}
    >
      <div className="flex items-center gap-3">
        <Icon size={18} className="shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1">{message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-1 text-white/80 transition hover:bg-white/15 hover:text-white"
          aria-label="Dismiss notification"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
