import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1200px] items-center px-4 py-4 md:px-6 md:py-6">
      <section className="minimal-card minimal-shadow w-full p-5 md:p-6">
        <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-5">
          <div className="space-y-3">
            <p className="text-[13px] uppercase tracking-[0.18em] text-slate-500">Habitflow Platform</p>
            <h1 className="font-display text-[36px] font-bold leading-[1.1] text-slate-900 md:text-[46px] lg:text-[54px]">
              Build Your Habits
              <br />
              Consistently
            </h1>
            <p className="hb-body max-w-xl text-slate-600">
              Track daily wins, grow streaks, earn XP, and climb a real leaderboard with a premium habit
              experience.
            </p>

            <div className="grid gap-2 pt-1 sm:flex sm:flex-wrap">
              <Link to="/register" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto sm:px-6">Get Started</Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="soft" className="w-full sm:w-auto sm:px-6">
                  Login
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid gap-3">
            <div className="rounded-xl border border-slate-200 bg-[#f8f7f5] p-4">
              <p className="hb-label text-slate-500">Today</p>
              <p className="mt-1 text-[32px] font-bold leading-none text-slate-900 md:text-[36px]">+92 XP</p>
              <div className="mt-3 h-2 rounded-full bg-white/50">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-amber-300 to-orange-300" />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#f8f7f5] p-4">
              <p className="hb-label text-slate-500">Current Momentum</p>
              <p className="mt-1 text-[30px] font-bold leading-none text-emerald-600 md:text-[34px]">12 Day Streak</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#f8f7f5] p-4">
              <p className="hb-label text-slate-500">Global Rank Potential</p>
              <p className="hb-body mt-1 text-slate-700">Stay consistent for 7 days to jump into top positions.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
