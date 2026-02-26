export default function Toast({ message = "", variant = "success", onClose }) {
  if (!message) return null;

  const theme =
    variant === "error"
      ? "border-rose-200 bg-rose-50 text-rose-700"
      : "border-emerald-200 bg-emerald-50 text-emerald-700";

  return (
    <div className={`flex items-center justify-between rounded-xl border px-4 py-2 text-sm ${theme}`}>
      <span>{message}</span>
      <button type="button" className="ml-3 text-xs font-medium" onClick={onClose}>
        Dismiss
      </button>
    </div>
  );
}
