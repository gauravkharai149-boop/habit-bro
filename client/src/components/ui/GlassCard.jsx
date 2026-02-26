export default function GlassCard({ children, className = "" }) {
  return (
    <section className={`glass rounded-2xl p-4 shadow-glass ${className}`}>
      {children}
    </section>
  );
}
