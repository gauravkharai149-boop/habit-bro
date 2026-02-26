import { useMemo, useState } from "react";
import AddHabitModal from "../components/habit/AddHabitModal";
import AppShell from "../components/layout/AppShell";
import Button from "../components/ui/Button";
import Avatar from "../components/ui/Avatar";
import HabitItem from "../components/habit/HabitItem";
import Toast from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { useHabits } from "../context/HabitContext";
import getApiErrorMessage from "../lib/getApiErrorMessage";

const weekBars = [34, 44, 40, 50, 46, 41, 39];
const weekLabels = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    habits,
    leaderboard,
    habitsLoading,
    leaderboardLoading,
    habitsError,
    leaderboardError,
    createHabit,
    updateHabit,
    archiveHabit,
    toggleChecklistItem,
    completeHabit,
    removeHabit
  } = useHabits();

  const [actionError, setActionError] = useState("");
  const [toast, setToast] = useState({ message: "", variant: "success" });
  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  const nowText = useMemo(
    () =>
      new Date().toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
    []
  );

  const todayDone = habits.filter((habit) =>
    habit.completedDates.some((d) => {
      const dt = new Date(d);
      const now = new Date();
      return (
        dt.getUTCFullYear() === now.getUTCFullYear() &&
        dt.getUTCMonth() === now.getUTCMonth() &&
        dt.getUTCDate() === now.getUTCDate()
      );
    })
  ).length;

  const openCreate = () => {
    setEditingHabit(null);
    setHabitModalOpen(true);
  };

  const openEdit = (habit) => {
    setEditingHabit(habit);
    setHabitModalOpen(true);
  };

  const handleSaveHabit = async (payload) => {
    try {
      setActionError("");
      if (editingHabit) {
        await updateHabit(editingHabit.id, payload);
        setToast({ message: "Habit updated successfully", variant: "success" });
      } else {
        await createHabit(payload);
        setToast({ message: "Habit created successfully", variant: "success" });
      }
      setTimeout(() => setToast({ message: "", variant: "success" }), 2200);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Could not save habit."));
      throw error;
    }
  };

  const handleCompleteHabit = async (id) => {
    try {
      setActionError("");
      await completeHabit(id);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Could not complete habit."));
    }
  };

  const handleArchiveHabit = async (id) => {
    try {
      setActionError("");
      await archiveHabit(id);
      setToast({ message: "Habit archived", variant: "success" });
      setTimeout(() => setToast({ message: "", variant: "success" }), 2200);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Could not archive habit."));
    }
  };

  const handleDeleteHabit = async (id) => {
    const confirmed = window.confirm("Delete this habit permanently?");
    if (!confirmed) return;

    try {
      setActionError("");
      await removeHabit(id);
      setToast({ message: "Habit deleted", variant: "success" });
      setTimeout(() => setToast({ message: "", variant: "success" }), 2200);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Could not delete habit."));
    }
  };

  const handleToggleChecklist = async (habitId, itemIndex) => {
    try {
      setActionError("");
      await toggleChecklistItem(habitId, itemIndex);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Could not update checklist item."));
    }
  };

  return (
    <AppShell>
      <Toast
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast({ message: "", variant: "success" })}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-3">
          <section className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[32px] leading-tight font-semibold text-[#2f477a] max-md:text-[30px]">
                Good Evening, {user?.name?.split(" ")[0] || "User"}
              </h1>
              <p className="mt-2 text-[15px] text-[#4f6795]">Small steps every day lead to big results.</p>
              <p className="mt-1 text-[13px] text-[#6a7fa7]">{nowText}</p>
            </div>
            <Button
              className="h-11 rounded-full border-orange-300/70 bg-orange-500 px-6 text-[15px] text-white shadow-[0_8px_16px_rgba(249,115,22,0.2)] hover:bg-orange-400 max-md:w-full"
              onClick={openCreate}
            >
              + Add New Habit
            </Button>
          </section>

          <section className="frosted-card p-6">
            <h2 className="mb-4 text-[20px] font-semibold leading-none text-[#2f477a]">Today&apos;s Habits</h2>
            {habitsError ? <p className="mb-2 text-sm text-rose-700">{habitsError}</p> : null}
            {actionError ? <p className="mb-2 text-sm text-rose-700">{actionError}</p> : null}
            <div className="space-y-3">
              {habitsLoading ? (
                <p className="hb-body rounded-lg bg-white/50 p-3 text-[#506999]">Loading habits...</p>
              ) : habits.length > 0 ? (
                habits.map((habit) => (
                  <HabitItem
                    key={habit.id}
                    habit={habit}
                    onComplete={handleCompleteHabit}
                    onEdit={openEdit}
                    onArchive={handleArchiveHabit}
                    onDelete={handleDeleteHabit}
                    onToggleChecklist={handleToggleChecklist}
                  />
                ))
              ) : (
                <div className="mx-auto max-w-sm rounded-xl border border-[#c4d8f0] bg-white/60 p-5 text-center">
                  <p className="mb-1 text-xl text-[#5a74a3]">O</p>
                  <p className="hb-body text-[#506999]">No habits yet. Add your first one.</p>
                </div>
              )}
            </div>
          </section>

          <section className="frosted-card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[20px] font-semibold leading-none text-[#2f477a]">Weekly Activity</h2>
              <p className="text-[13px] text-[#5871a0]">
                <span className="text-orange-400">o</span> Completed / Goal
              </p>
            </div>
            <div className="rounded-xl bg-white/35 p-3">
              <div className="flex items-end gap-3">
                {weekBars.map((h, idx) => (
                  <div key={weekLabels[idx]} className="flex w-full flex-col items-center gap-1">
                    <div className={`w-full rounded-md ${idx % 2 === 0 ? "bg-orange-500/85" : "bg-blue-500/70"}`} style={{ height: `${h * 1.4}px` }} />
                    <span className="text-xs text-[#506999]">{weekLabels[idx]}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:col-span-1">
          <section className="frosted-card p-5">
            <p className="text-[13px] text-[#5470a1]">My Streak</p>
            <p className="mt-2 text-[58px] leading-none font-semibold text-[#2f477a]">{user?.totalStreak || 0}</p>
            <p className="text-[16px] text-[#3f5c8d]">Day Streak</p>
          </section>

          <section className="frosted-card p-5">
            <h3 className="text-[18px] leading-none font-semibold text-[#2f477a]">Today&apos;s Progress</h3>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-[44px] leading-none font-semibold text-[#2f477a]">
                  {todayDone}/{habits.length || 1}
                </p>
                <p className="text-[13px] text-[#546d9d]">Completed</p>
              </div>
              <div className="grid h-24 w-24 place-items-center rounded-full border-[10px] border-orange-300 text-2xl font-semibold text-[#2f477a]">
                {habits.length ? Math.round((todayDone / habits.length) * 100) : 0}%
              </div>
            </div>
          </section>

          <section className="frosted-card p-4">
            <h3 className="text-[20px] leading-none font-semibold text-[#2f477a]">Leaderboard</h3>
            {leaderboardError ? <p className="mb-2 mt-2 text-sm text-rose-700">{leaderboardError}</p> : null}
            <div className="mt-3 space-y-2">
              {(leaderboardLoading ? [] : [...leaderboard].sort((a, b) => b.xp - a.xp).slice(0, 4)).map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between rounded-xl border p-2.5 ${entry.id === user?.id ? "border-orange-200 bg-orange-50/60" : "border-[#c4d8f0] bg-white/65"}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-blue-100 px-1.5 text-xs font-semibold text-blue-700">#{idx + 1}</span>
                    <Avatar user={entry} size={28} />
                    <span className="text-sm font-medium text-[#2e4676]">{entry.name}</span>
                  </div>
                  <span className="text-sm text-[#415b8d]">{entry.xp} XP</span>
                </div>
              ))}
              {leaderboardLoading ? <p className="text-sm text-[#5d75a2]">Loading leaderboard...</p> : null}
            </div>
          </section>
        </aside>
      </div>

      <AddHabitModal
        open={habitModalOpen}
        onClose={() => {
          setHabitModalOpen(false);
          setEditingHabit(null);
        }}
        initialHabit={editingHabit}
        onSubmit={handleSaveHabit}
      />
    </AppShell>
  );
}
