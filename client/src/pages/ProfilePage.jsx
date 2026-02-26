import AppShell from "../components/layout/AppShell";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useHabits } from "../context/HabitContext";
import Avatar from "../components/ui/Avatar";
import ProfileImageUploader from "../components/profile/ProfileImageUploader";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

export default function ProfilePage() {
  const { user, updateProfileName, uploadProfileImage, removeProfileImage } = useAuth();
  const { habits } = useHabits();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || "");
  const [savingName, setSavingName] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setNameInput(user?.name || "");
  }, [user?.name]);

  const longestHabitStreak = habits.reduce((best, habit) => Math.max(best, habit.streak), 0);
  const totalCompletions = habits.reduce((count, habit) => count + habit.completedDates.length, 0);

  return (
    <AppShell>
      <section className="frosted-card p-6">
        <h1 className="hb-page-title text-slate-900">Profile</h1>
        <p className="hb-body text-slate-500">Account and performance overview</p>
      </section>

      <section className="frosted-card p-6">
        <div className="mx-auto max-w-[420px] space-y-4 text-center">
          <div className="flex justify-center">
            <Avatar user={user} size={96} />
          </div>
          <ProfileImageUploader
            user={user}
            onUpload={uploadProfileImage}
            onRemove={removeProfileImage}
            hasCustomImage={Boolean(user?.profileImage)}
          />
          <p className="text-xs text-slate-500">Allowed: JPG, PNG, WEBP | Max size: 2MB</p>
          {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
          {error ? <p className="text-sm text-rose-700">{error}</p> : null}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="frosted-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="hb-section-title text-slate-900">Account</h2>
            {!editingName ? (
              <Button variant="ghost" className="h-9 px-3 text-[13px]" onClick={() => setEditingName(true)}>
                Edit Name
              </Button>
            ) : null}
          </div>
          <div className="mt-3 space-y-2">
            {editingName ? (
              <div className="space-y-2">
                <Input
                  label="Name"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    setMessage("");
                    setError("");
                  }}
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    className="w-full"
                    disabled={savingName}
                    onClick={async () => {
                      try {
                        setSavingName(true);
                        setError("");
                        setMessage("");
                        await updateProfileName(nameInput);
                        setEditingName(false);
                        setMessage("Name updated successfully.");
                      } catch (err) {
                        setError(err.message || "Failed to update name.");
                      } finally {
                        setSavingName(false);
                      }
                    }}
                  >
                    {savingName ? "Saving..." : "Save"}
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => {
                      setEditingName(false);
                      setNameInput(user?.name || "");
                      setError("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <p className="hb-body text-slate-700">Name: {user?.name || "-"}</p>
            )}
            <p className="hb-body text-slate-700">Email: {user?.email || "-"}</p>
            <p className="hb-body text-slate-700">XP: {user?.xp || 0}</p>
            <p className="hb-body text-slate-700">
              Image Source: {user?.profileImage ? "Custom Upload" : user?.googleImage ? "Google" : "Initials Fallback"}
            </p>
          </div>
        </div>

        <div className="frosted-card p-6">
          <h2 className="hb-section-title text-slate-900">Stats</h2>
          <div className="mt-3 space-y-2">
            <p className="hb-body text-slate-700">Best Total Streak: {user?.totalStreak || 0}</p>
            <p className="hb-body text-slate-700">Best Habit Streak: {longestHabitStreak}</p>
            <p className="hb-body text-slate-700">Total Habits: {habits.length}</p>
            <p className="hb-body text-slate-700">Total Completions: {totalCompletions}</p>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
