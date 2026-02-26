import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import api from "../lib/api";
import getApiErrorMessage from "../lib/getApiErrorMessage";

const HabitContext = createContext(null);

const normalizeChecklist = (items) =>
  (Array.isArray(items) ? items : []).map((item) => ({
    text: typeof item === "string" ? item : item?.text || "",
    completed: Boolean(item?.completed)
  }));

const normalizeHabit = (habit) => ({
  id: habit.id || habit._id,
  _id: habit._id || habit.id,
  userId: habit.userId,
  title: habit.title,
  description: habit.description || "",
  icon: habit.icon || "target",
  color: habit.color || "orange",
  habitType: habit.habitType || "simple",
  targetValue: habit.targetValue ?? null,
  unit: habit.unit || "",
  checklistItems: normalizeChecklist(habit.checklistItems),
  frequency: habit.frequency || "daily",
  repeatDays: habit.repeatDays || [],
  reminderTimes: habit.reminderTimes || [],
  startDate: habit.startDate,
  endDate: habit.endDate,
  xpValue: habit.xpValue || 10,
  isArchived: Boolean(habit.isArchived),
  streakCount: habit.streakCount ?? habit.streak ?? 0,
  streak: habit.streakCount ?? habit.streak ?? 0,
  completedDates: habit.completedDates || [],
  createdAt: habit.createdAt,
  updatedAt: habit.updatedAt
});

const sanitizePayload = (payload) => ({
  title: payload.title?.trim() || "",
  description: payload.description?.trim() || "",
  icon: payload.icon || "target",
  color: payload.color || "orange",
  habitType: payload.habitType || "simple",
  targetValue:
    payload.targetValue === "" || payload.targetValue === null || payload.targetValue === undefined
      ? null
      : Number(payload.targetValue),
  unit: payload.unit?.trim() || "",
  checklistItems: (payload.checklistItems || []).map((item) => (typeof item === "string" ? item.trim() : item.text?.trim())).filter(Boolean),
  frequency: payload.frequency || "daily",
  repeatDays: payload.repeatDays || [],
  reminderEnabled: Boolean(payload.reminderEnabled),
  reminderTimes: payload.reminderEnabled ? (payload.reminderTimes || []).filter(Boolean) : [],
  startDate: payload.startDate,
  endDate: payload.endDate || null
});

export function HabitProvider({ children }) {
  const { isAuthenticated, initializing, setUser } = useAuth();
  const [habits, setHabits] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [habitsLoading, setHabitsLoading] = useState(false);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [habitsError, setHabitsError] = useState("");
  const [leaderboardError, setLeaderboardError] = useState("");

  const fetchHabits = useCallback(async () => {
    if (!isAuthenticated) {
      setHabits([]);
      return;
    }
    setHabitsLoading(true);
    setHabitsError("");
    try {
      const { data } = await api.get("/habits");
      setHabits((data.habits || []).map(normalizeHabit));
    } catch (error) {
      setHabitsError(getApiErrorMessage(error, "Failed to fetch habits."));
    } finally {
      setHabitsLoading(false);
    }
  }, [isAuthenticated]);

  const fetchLeaderboard = useCallback(async () => {
    setLeaderboardLoading(true);
    setLeaderboardError("");
    try {
      const { data } = await api.get("/leaderboard", { params: { page: 1, limit: 50 } });
      setLeaderboard(data.entries || []);
    } catch (error) {
      setLeaderboardError(getApiErrorMessage(error, "Failed to fetch leaderboard."));
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  const createHabit = async (payload) => {
    const { data } = await api.post("/habits", sanitizePayload(payload));
    const nextHabit = normalizeHabit(data.habit);
    setHabits((prev) => [nextHabit, ...prev]);
    return nextHabit;
  };

  const updateHabit = async (id, payload) => {
    const { data } = await api.put(`/habits/${id}`, sanitizePayload(payload));
    const nextHabit = normalizeHabit(data.habit);
    setHabits((prev) => prev.map((habit) => (habit.id === id ? nextHabit : habit)));
    return nextHabit;
  };

  const archiveHabit = async (id) => {
    await api.patch(`/habits/${id}/archive`);
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
  };

  const toggleChecklistItem = async (id, itemIndex) => {
    const { data } = await api.patch(`/habits/${id}/checklist/${itemIndex}/toggle`);
    const nextHabit = normalizeHabit(data.habit);
    setHabits((prev) => prev.map((habit) => (habit.id === id ? nextHabit : habit)));
    return nextHabit;
  };

  const completeHabit = async (id) => {
    const { data } = await api.post(`/habits/${id}/complete`);
    const completed = normalizeHabit(data.habit);
    setHabits((prev) => prev.map((habit) => (habit.id === id ? completed : habit)));
    if (data.user) {
      setUser(data.user);
    }
    await fetchLeaderboard();
    return data;
  };

  const removeHabit = async (id) => {
    await api.delete(`/habits/${id}`);
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
  };

  useEffect(() => {
    if (!initializing) {
      fetchHabits();
      fetchLeaderboard();
    }
  }, [initializing, fetchHabits, fetchLeaderboard]);

  const value = useMemo(
    () => ({
      habits,
      leaderboard,
      habitsLoading,
      leaderboardLoading,
      habitsError,
      leaderboardError,
      fetchHabits,
      fetchLeaderboard,
      createHabit,
      updateHabit,
      archiveHabit,
      toggleChecklistItem,
      completeHabit,
      removeHabit
    }),
    [
      habits,
      leaderboard,
      habitsLoading,
      leaderboardLoading,
      habitsError,
      leaderboardError,
      fetchHabits,
      fetchLeaderboard
    ]
  );

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>;
}

export function useHabits() {
  const context = useContext(HabitContext);
  if (!context) {
    throw new Error("useHabits must be used inside HabitProvider");
  }
  return context;
}
