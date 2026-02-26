export default function Input({ label, error, className = "", ...props }) {
  return (
    <label className="block space-y-1">
      <span className="hb-label text-slate-600">{label}</span>
      <input
        {...props}
        className={`h-[40px] w-full rounded-lg border border-slate-200 bg-[#f8f7f5] px-3 text-[14px] text-slate-800 placeholder:text-slate-400 outline-none ring-amber-300/50 transition focus:ring ${className}`}
      />
      {error ? <span className="text-xs text-rose-700">{error}</span> : null}
    </label>
  );
}
