import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import GlassCard from "../components/ui/GlassCard";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl items-center px-4 py-10">
      <GlassCard className="w-full bg-white/20 text-center">
        <h1 className="font-display text-6xl font-bold text-white">404</h1>
        <p className="mt-2 text-white/85">Page not found.</p>
        <Link to="/">
          <Button className="mt-5">Go Home</Button>
        </Link>
      </GlassCard>
    </div>
  );
}
