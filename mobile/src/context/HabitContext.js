import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../lib/api";
import { useAuth } from "./AuthContext";

const HabitContext = createContext(null);

const normalizeHabit = (habit) => ({
  id: habit._id || habit.id,
  title: habit.title,
  description: habit.description || "",
  streakCount: habit.streakCount ?? habit.streak ?? 0,
  xpValue: habit.xpValue || 10,
  habitType: habit.habitType || "simple",
  completedDates: habit.completedDates || []
});

export function HabitProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchHabits = useCallback(async () => {
    if (!isAuthenticated) {
      setHabits([]);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get("/habits");
      setHabits((data.habits || []).map(normalizeHabit));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const addHabit = async ({ title, description }) => {
    const { data } = await api.post("/habits", {
      title: title.trim(),
      description: description.trim(),
      habitType: "simple",
      icon: "target",
      color: "orange",
      frequency: "daily",
      reminderEnabled: false,
      repeatDays: [],
      reminderTimes: [],
      checklistItems: [],
      startDate: new Date().toISOString().slice(0, 10)
    });

    setHabits((prev) => [normalizeHabit(data.habit), ...prev]);
  };

  const completeHabit = async (id) => {
    const { data } = await api.post(`/habits/${id}/complete`);
    const next = normalizeHabit(data.habit);
    setHabits((prev) => prev.map((habit) => (habit.id === id ? next : habit)));
  };

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const value = useMemo(
    () => ({
      habits,
      loading,
      fetchHabits,
      addHabit,
      completeHabit
    }),
    [habits, loading, fetchHabits]
  );

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>;
}

export function useHabits() {
  const context = useContext(HabitContext);
  if (!context) throw new Error("useHabits must be used inside HabitProvider");
  return context;
}
