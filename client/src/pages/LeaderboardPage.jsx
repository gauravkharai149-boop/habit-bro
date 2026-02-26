import AppShell from "../components/layout/AppShell";
import { useHabits } from "../context/HabitContext";
import Avatar from "../components/ui/Avatar";

export default function LeaderboardPage() {
  const { leaderboard, leaderboardLoading, leaderboardError } = useHabits();
  const ordered = [...leaderboard].sort((a, b) => b.xp - a.xp);

  return (
    <AppShell>
      <section className="frosted-card p-6">
        <h1 className="hb-page-title text-slate-900">Global Leaderboard</h1>
        <p className="hb-body text-slate-500">Top performers by XP</p>
      </section>

      <section className="frosted-card p-6">
        {leaderboardError ? <p className="mb-2 text-sm text-rose-700">{leaderboardError}</p> : null}
        <div className="space-y-2">
          {leaderboardLoading ? (
            <p className="hb-body text-slate-500">Loading leaderboard...</p>
          ) : (
            ordered.map((entry, index) => (
              <article key={entry.id} className="frosted-pill flex items-center justify-between rounded-lg p-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 text-xs font-semibold text-slate-500">#{index + 1}</span>
                  <Avatar user={entry} size={28} />
                  <div>
                    <p className="hb-body font-semibold text-slate-900">{entry.name}</p>
                    <p className="text-xs text-slate-500">Best Streak: {entry.totalStreak}</p>
                  </div>
                </div>
                <p className="hb-body font-medium text-slate-700">{entry.xp} XP</p>
              </article>
            ))
          )}
        </div>
      </section>
    </AppShell>
  );
}
