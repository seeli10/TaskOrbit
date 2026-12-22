import { useEffect } from "react";
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from "lucide-react";

const variants = {
  success: { className: "bg-emerald-600", Icon: CheckCircle2 },
  error: { className: "bg-rose-600", Icon: XCircle },
  info: { className: "bg-slate-800", Icon: Info },
  warning: { className: "bg-amber-600", Icon: TriangleAlert },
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
      className={`animate-in fixed bottom-5 right-5 z-[100] flex max-w-sm items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${className}`}
    >
      <Icon size={18} className="shrink-0" aria-hidden="true" />
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-1 rounded-md p-1 text-white/80 transition hover:bg-white/15 hover:text-white"
        aria-label="Dismiss notification"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
