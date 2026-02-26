export default function Button({
  children,
  type = "button",
  onClick,
  disabled = false,
  variant = "primary",
  className = ""
}) {
  const variants = {
    primary:
      "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-400 hover:to-orange-400 border border-amber-300/50 shadow-soft",
    soft: "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200",
    danger: "bg-rose-400/70 text-rose-950 hover:bg-rose-300 border border-rose-100/60",
    ghost: "bg-transparent text-slate-700 hover:bg-white border border-slate-200"
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`h-[42px] max-md:h-[40px] rounded-lg px-4 text-[15px] font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
